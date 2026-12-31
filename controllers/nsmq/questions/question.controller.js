'use strict';
const mongoose = require('mongoose');
const Question = require('../../../models/nsmq/questions/question.model');
const Round = require('../../../models/nsmq/rounds/round.model');
const Event = require('../../../models/nsmq/events/event.model');
const { createResourceController } = require('../shared/resource.controller');
const base = createResourceController(Question, {
  searchable: ['prompt', 'subject', 'type'],
  filterable: ['event', 'round', 'subject', 'type', 'difficulty', 'status'],
  sort: { event: 1, round: 1, sequence: 1 }
});
const normalize = value => String(value || '').normalize('NFKC').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
const submitAnswer = async (req, res) => {
  const session = await mongoose.startSession();
  try {
    const { schoolId, answer = '', response_time_ms, clue_reached } = req.body;
    if (!mongoose.isValidObjectId(schoolId)) return res.status(400).json({ success: false, error: 'A valid schoolId is required' });
    let response;
    await session.withTransaction(async () => {
      const question = await Question.findById(req.params.id).select('+correct_answer +answers').session(session);
      if (!question) { const error = new Error('Question not found'); error.status = 404; throw error; }
      const round = await Round.findById(question.round).session(session);
      if (!round) throw new Error('Question round not found');
      const event = await Event.findById(question.event).session(session);
      if (!event) throw new Error('Question event not found');
      const participant = event.participants.find(item => String(item.school) === String(schoolId));
      if (!participant) throw new Error('The school is not a participant in this contest');
      if (event.status === 'completed' || event.status === 'cancelled') throw new Error('This contest no longer accepts answers');
      if (question.answers.some(item => String(item.school) === String(schoolId))) { const error = new Error('This school has already answered this question'); error.status = 409; throw error; }
      if (question.type === 'speed_race' && question.answers.some(item => item.is_correct)) { const error = new Error('This speed-race question has already been answered correctly'); error.status = 409; throw error; }
      const passed = req.body.passed === true;
      const correctAnswers = [question.correct_answer, ...question.accepted_answers].filter(Boolean).map(normalize);
      const isCorrect = !passed && correctAnswers.includes(normalize(answer));
      const hasPointsOverride = req.body.points_awarded !== undefined && req.body.points_awarded !== null && Number.isFinite(Number(req.body.points_awarded));
      let points = passed ? Number(round.scoring.pass_points || 0)
        : isCorrect ? Number(question.points ?? round.scoring.correct_points ?? 0)
          : -Math.abs(Number(question.penalty_points ?? round.scoring.incorrect_points ?? 0));
      if (hasPointsOverride) points = Number(req.body.points_awarded);
      if (isCorrect && question.type === 'riddle' && clue_reached && !hasPointsOverride) {
        const clue = question.clues.find(item => item.sequence === Number(clue_reached)) ||
          round.scoring.clue_points.find(item => item.clue === Number(clue_reached));
        if (clue) points = clue.points;
      }
      question.answers.push({ school: schoolId, answer, is_correct: isCorrect, points_awarded: points, response_time_ms, clue_reached, was_buzzed: question.type === 'speed_race' && req.body.was_buzzed !== false, answered_at: new Date() });
      question.status = 'answered';
      await question.save({ session });
      let score = round.scores.find(item => String(item.school) === String(schoolId));
      if (!score) { round.scores.push({ school: schoolId, points: 0, correct: 0, incorrect: 0 }); score = round.scores[round.scores.length - 1]; }
      score.points += points;
      if (passed) score.passed += 1; else if (isCorrect) score.correct += 1; else score.incorrect += 1;
      await round.save({ session });
      participant.final_score += points;
      await event.save({ session });
      response = { questionId: question._id, schoolId, is_correct: isCorrect, points_awarded: points, round_score: score.points, event_score: participant?.final_score };
    });
    return res.status(201).json({ success: true, data: response });
  } catch (error) { return res.status(error.status || 400).json({ success: false, error: error.message }); }
  finally { await session.endSession(); }
};
const safeQuestion = document => {
  const data = document.toObject ? document.toObject() : { ...document };
  delete data.correct_answer;
  delete data.explanation;
  delete data.answers;
  return data;
};
const create = async (req, res) => {
  try {
    const document = await Question.create(req.body);
    return res.status(201).json({ success: true, data: safeQuestion(document) });
  } catch (error) { return res.status(400).json({ success: false, error: error.message }); }
};
const createMany = async (req, res) => {
  if (!Array.isArray(req.body) || !req.body.length) return res.status(400).json({ success: false, error: 'Request body must be a non-empty array' });
  try {
    const documents = await Question.insertMany(req.body, { ordered: false });
    return res.status(201).json({ success: true, count: documents.length, data: documents.map(safeQuestion) });
  } catch (error) { return res.status(400).json({ success: false, error: error.message, insertedCount: error.insertedDocs?.length || 0 }); }
};
const update = async (req, res) => {
  try {
    const document = await Question.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!document) return res.status(404).json({ success: false, error: 'Question not found' });
    return res.json({ success: true, data: safeQuestion(document) });
  } catch (error) { return res.status(400).json({ success: false, error: error.message }); }
};
module.exports = { ...base, create, createMany, update, submitAnswer };

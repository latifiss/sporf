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
const normalize = value => String(value || '').normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g, '');
const submitAnswer = async (req, res) => {
  const session = await mongoose.startSession();
  try {
    const { schoolId, answer = '', response_time_ms, clue_reached } = req.body;
    if (!mongoose.isValidObjectId(schoolId)) return res.status(400).json({ success: false, error: 'A valid schoolId is required' });
    let response;
    await session.withTransaction(async () => {
      const question = await Question.findById(req.params.id).select('+correct_answer').session(session);
      if (!question) { const error = new Error('Question not found'); error.status = 404; throw error; }
      const round = await Round.findById(question.round).session(session);
      if (!round) throw new Error('Question round not found');
      const passed = req.body.passed === true;
      const correctAnswers = [question.correct_answer, ...question.accepted_answers].filter(Boolean).map(normalize);
      const isCorrect = !passed && correctAnswers.includes(normalize(answer));
      let points = passed ? Number(round.scoring.pass_points || 0)
        : isCorrect ? Number(question.points || round.scoring.correct_points || 0)
          : Number(question.penalty_points || round.scoring.incorrect_points || 0);
      if (isCorrect && question.type === 'riddle' && clue_reached) {
        const clue = question.clues.find(item => item.sequence === Number(clue_reached)) ||
          round.scoring.clue_points.find(item => item.clue === Number(clue_reached));
        if (clue) points = clue.points;
      }
      question.answers.push({ school: schoolId, answer, is_correct: isCorrect, points_awarded: points, response_time_ms, clue_reached, answered_at: new Date() });
      question.status = 'answered';
      await question.save({ session });
      let score = round.scores.find(item => String(item.school) === String(schoolId));
      if (!score) { round.scores.push({ school: schoolId, points: 0, correct: 0, incorrect: 0 }); score = round.scores[round.scores.length - 1]; }
      score.points += points;
      if (passed) score.passed += 1; else if (isCorrect) score.correct += 1; else score.incorrect += 1;
      await round.save({ session });
      const event = await Event.findById(question.event).session(session);
      const participant = event?.participants.find(item => String(item.school) === String(schoolId));
      if (participant) { participant.final_score += points; await event.save({ session }); }
      response = { questionId: question._id, schoolId, is_correct: isCorrect, points_awarded: points, round_score: score.points, event_score: participant?.final_score };
    });
    return res.status(201).json({ success: true, data: response });
  } catch (error) { return res.status(error.status || 400).json({ success: false, error: error.message }); }
  finally { await session.endSession(); }
};
module.exports = { ...base, submitAnswer };

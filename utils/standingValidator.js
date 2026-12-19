const validateStandingData = (data) => {
  const errors = [];

  if (!data.code || typeof data.code !== 'number') {
    errors.push('Code is required and must be a number');
  }

  if (!data.data) {
    errors.push('Data object is required');
  } else {
    if (!Array.isArray(data.data.stages)) {
      errors.push('Stages must be an array');
    }

    if (!Array.isArray(data.data.standings)) {
      errors.push('Standings must be an array');
    } else {
      data.data.standings.forEach((group, groupIndex) => {
        if (!group.id)
          errors.push(`Standings group ${groupIndex}: id is required`);
        if (!group.name)
          errors.push(`Standings group ${groupIndex}: name is required`);

        if (Array.isArray(group.rows)) {
          group.rows.forEach((row, rowIndex) => {
            if (!row.team || !row.team.id)
              errors.push(
                `Row ${rowIndex} in group ${groupIndex}: team id is required`
              );
            if (!row.team || !row.team.name)
              errors.push(
                `Row ${rowIndex} in group ${groupIndex}: team name is required`
              );
            if (!row.team || !row.team.shortname)
              errors.push(
                `Row ${rowIndex} in group ${groupIndex}: team shortname is required`
              );
            if (!row.stage_id)
              errors.push(
                `Row ${rowIndex} in group ${groupIndex}: stage_id is required`
              );
            if (typeof row.position !== 'number')
              errors.push(
                `Row ${rowIndex} in group ${groupIndex}: position must be a number`
              );
            if (typeof row.matches !== 'number')
              errors.push(
                `Row ${rowIndex} in group ${groupIndex}: matches must be a number`
              );
            if (typeof row.wins !== 'number')
              errors.push(
                `Row ${rowIndex} in group ${groupIndex}: wins must be a number`
              );
            if (typeof row.losses !== 'number')
              errors.push(
                `Row ${rowIndex} in group ${groupIndex}: losses must be a number`
              );
            if (typeof row.streak !== 'number')
              errors.push(
                `Row ${rowIndex} in group ${groupIndex}: streak must be a number`
              );
          });
        }
      });
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

module.exports = { validateStandingData };

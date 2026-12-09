export const getHealth = (req, res) => {
  res.json({ status: 'ok', service: 'ourboutique-backend', time: new Date().toISOString() });
};

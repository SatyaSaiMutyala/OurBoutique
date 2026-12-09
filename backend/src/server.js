import app from './app.js';
import { config } from './config/index.js';

app.listen(config.port, () => {
  console.log(`Our Boutique API running on http://localhost:${config.port}/api`);
});

import 'dotenv/config';
import app from './app';
import { assertJwtSecret } from './auth/jwt';

const PORT = Number(process.env.PORT || 5000);

assertJwtSecret();

app.listen(PORT, () => {
  console.log(`Servidor ControlLabs corriendo en http://localhost:${PORT}`);
});

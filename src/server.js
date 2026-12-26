import { createApi } from './http.js';

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST || '127.0.0.1';

const server = createApi();
server.listen(port, host, () => {
  console.log('CodeChef profile API listening on %s:%s', host, server.address().port);
});

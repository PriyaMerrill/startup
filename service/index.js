const express = require('express');
const cookieParse = require('cookie-parser');
const app = express();

//use the port on the command line or 4000
const port = process.argv.length > 2 ? process.argv[2] : 4000;
//turn json request bodies into req.body
app.use(express.json());
//turn cookie header into req.cookies
app.use(cookieParse());
//serve built frontend when its deployed
app.use(express.static('public'));
//every endpoint starts with /api
const apiRouter = express.Router();
app.use('/api', apiRouter);
//test endpoint
apiRouter.get('/test', (_req, res) => {
    res.send({msg: 'Doable service is running!!!!'});
});
app.listen(port, () => {
    console.log(`Listening on port ${port}`);
});
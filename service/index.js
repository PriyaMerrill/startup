const express = require('express');
const cookieParse = require('cookie-parser');
const app = express();

const bcrypt = require('bcryptjs');
const uuid = require('uuid');

const DB = require('./database.js');
const { peerProxy } = require('./peerProxy.js');
const authCookieName = 'token';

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

//register a new user
apiRouter.post('/auth/create', async (req, res) => {
    if(!req.body.username || !req.body.password) {
        //400, request is missing something
        res.status(400).send({msg: 'Username and password are required'});
    } else if (await findUser('username', req.body.username)){
        //409, username already exists
        res.status(409).send({msg: 'username is unavailable'});
    } else {
        const user = await createUser(req.body.username, req.body.password);
        setAuthCookie(res, user.token);
        res.send({username: user.username});
    }
});

//log in an existing user
apiRouter.post('/auth/login', async (req, res) => {
    const user = await findUser('username', req.body.username);
    //compare typed password against hash thats stored
    if (user && req.body.password && (await bcrypt.compare(req.body.password, user.password))){
        //new token for every login
        user.token = uuid.v4();
        await DB.updateUser(user);
        setAuthCookie(res, user.token);
        res.send({username: user.username});
    } else {
        //nobody can guess usernames so 401
        res.status(401).send({msg: 'Wrong username or password'});
    }
});

//log out
apiRouter.delete('/auth/logout', async (req, res) => {
    const user = await findUser('token', req.cookies[authCookieName]);
    if (user){
        //old token stops working
        await DB.updateUserDeleteAuth(user);
    }
    res.clearCookie(authCookieName);
    //it works
    res.status(204).end();
})

//only let logged in users into site
const verifyAuth = async(req, res, next) =>{
    const user= await findUser('token', req.cookies[authCookieName]);
    if (user){
        //remember the user and move on to the endpoint
        req.user = user;
        next();
    } else{
        res.status(401).send({msg: 'Unauthorized'});
    }
};

//get user's tasks
apiRouter.get('/tasks', verifyAuth, async (req, res) =>{
    res.send(await DB.getTasks(req.user.username));
});
//replace this user's tasks with the list that was sent
apiRouter.put('/tasks', verifyAuth, async (req, res) => {
    await DB.saveTasks(req.user.username, req.body);
    res.send(req.body);
});
//get this user's goals
apiRouter.get('/goals', verifyAuth, async (req, res) => {
    res.send(await DB.getGoals(req.user.username));
});
//replace this user's goals
apiRouter.put('/goals', verifyAuth, async (req, res) => {
    await DB.saveGoals(req.user.username, req.body);
    res.send(req.body);
});
//get the shared group list
apiRouter.get('/group', verifyAuth, async (_req, res) =>{
    res.send(await DB.getGroup());
});
//replace the shared group list
apiRouter.put('/group', verifyAuth, async (req, res) => {
    await DB.saveGroup(req.body);
    res.send(req.body);
});

//make a user with a hashed password and a token
async function createUser(username, password) {
    const hashPassword = await bcrypt.hash(password, 10);
    const user = {username: username, password: hashPassword, token: uuid.v4()};
    await DB.addUser(user);
    return user;
    
}

//find a user by any field
async function findUser(field, value) {
    if (!value) return null;
    if (field === 'token'){
        return DB.userFromToken(value);
    }
    return DB.getUser(value);
}

//send the token to the browser in a cookie
function setAuthCookie(res, authToken){
    res.cookie(authCookieName, authToken, {
        //Https only
        secure: true,
        //Javascript cant read page
        httpOnly: true,
        //only sent to this site
        sameSite: 'strict',
    });
}

//anything not an endpoint or a file gets the React page
app.use((_req, res) => {
    res.sendFile('index.html', {root: 'public'});
});

//let WebSocket shares the same port
const httpService = app.listen(port, () => {
    console.log('Listening on port ${port}');
});
//listen for connections
peerProxy(httpService);
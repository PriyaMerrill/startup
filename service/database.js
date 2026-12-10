const { MongoClient } = require('mongodb');
const config = require('./dbConfig.json');

//build connection string from config
const url = `mongodb+srv://${config.userName}:${config.password}@${config.hostname}`;
const client = new MongoClient(url);
const db = client.db('doable');

//run when server starts
(async function testConnection() {
    try {
        await db.command({ping: 1});
        console.log(`DB connected to ${config.hostname}`);
    } catch (ex) {
        console.log(`Unable to connect to database because ${ex.message}`);
        process.exit(1);
    }
})();

//holds every user document
const userCollection = db.collection('user');

//find one by username
function getUser(username){
    return userCollection.findOne({username: username});
}

//find one from login token thats from the cookie
function userFromToken(token){
    return userCollection.findOne({token: token});
}

//save new user
async function addUser(user){
    await userCollection.insertOne(user);
}

//save changes to a user
async function updateUser(user){
    await userCollection.updateOne({username: user.username}, {$set: user});
}

//remove token on logout to stop old cookie
async function updateUserDeleteAuth(user){
    await userCollection.updateOne({username: user.username}, {$unset: {token: 1}});
}

//one document per user
const taskCollection = db.collection('tasks');

//get user's list
async function getTasks(username){
    const doc = await taskCollection.findOne({username: username});
    return doc ? doc.list : [];
}

//replace user's list
async function saveTasks(username, list) {
    await taskCollection.updateOne({username: username}, 
        {$set: {list: list}}, {upsert: true});
}

//one document per user
const goalCollection = db.collection('goals');

//get user's goals
async function getGoals(username){
    const doc = await goalCollection.findOne({username: username});
    return doc ? doc.list : [];
}

//replace user's goals
async function saveGoals(username, list) {
    await goalCollection.updateOne({username: username}, 
        {$set: {list: list}}, {upsert: true});
}

//one shared document for everyone
const groupCollection = db.collection('group');

//get shared list
async function getGroup(){
    const doc = await groupCollection.findOne({name: 'shared'});
    return doc ? doc.list : [];
}

//replace shared list
async function saveGroup(list){
    await groupCollection.updateOne({name: 'shared'}, 
        {$set: {list: list}}, {upsert: true});
}

//index.js can use these
module.exports = {getUser, userFromToken, addUser, 
    updateUser, updateUserDeleteAuth, getTasks, 
    saveTasks, getGoals, saveGoals, getGroup, saveGroup};
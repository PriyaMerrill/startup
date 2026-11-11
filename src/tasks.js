const KEY = 'tasks';

export function loadTasks(){
    //strings for localStorage not json
    return JSON.parse(localStorage.getItem(KEY)) || [];
}

export function saveTasks(tasks){
    localStorage.setItem(KEY, JSON.stringify(tasks));
}

export function makeTask(text, where){
    //unique id for each so they can be found and changed later
    return {id: Date.now(), text: text, where: where, done: false};
}
//get logged in user's tasks from the backend
export async function loadTasks() {
    const response = await fetch('/api/tasks');
    //empty lisr if not logged in
    if (response.status !== 200) return [];
    return response.json();
}
//spend the whole list to the backend
export function saveTasks(tasks){
    fetch('/api/tasks', {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(tasks),
    });
}

export function makeTask(text, where){
    //unique id for each so they can be found and changed
    return {id: Date.now(), text: text, where: where, done: false};
}
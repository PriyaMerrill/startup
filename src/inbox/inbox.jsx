import React from 'react';
import { loadTasks, makeTask, saveTasks } from '../tasks';

export function Inbox() {
    const [tasks, setTasks] = React.useState([]);
    //control input for add form
    const [newText, setNewText] = React.useState('');
    //load list from backend
    React.useEffect(() => {
        loadTasks().then((list) => setTasks(list));
    }, []);
    //change the list on screen and send new list to backend
    function updateTasks(newList){
        setTasks(newList);
        saveTasks(newList);
    }
    function addItem(e){
        e.preventDefault();
        //make new array so react will redraw
        updateTasks([...tasks, makeTask(newText, 'inbox')]);
        setNewText('');
    }
    function moveItem(id, where){
        //map makes a new list where same task gets a new where to go to new page
        updateTasks(tasks.map((t) => (t.id === id ? {...t, where: where } : t)));
    }

    const inboxItems = tasks.filter((t) => t.where === 'inbox');

    return (
        <main className="container py-4">
            <h1 className="text-center mb-4">Inbox</h1>
            <div className="text-center mb-4">
                <img className="img-fluid rounded shadow-sm" src="/inbox-image.png" alt="Inbox icon showing an arrow pointing into a tray" width="400" />
            </div>

            <section className="mb-4">
                <h2>Unsorted Items</h2>
                <ul className="list-group">
                    {/*turn each task into one list line and key will let React tell the rows apart */}
                    {inboxItems.map((t) => (
                        <li key={t.id} className='list-group-item d-flex flex-wrap justify-content-between align-items-center gap-2'>
                            <span>{t.text}</span>
                            <div className='d-flex gap-2'>
                                <button className='btn btn-outline-primary btn-sm' type='button' onClick={() => moveItem(t.id, 'week')}>Add to Week</button>
                                <button className='btn btn-outline-success btn-sm' type='button' onClick={() => moveItem(t.id, 'today')}>Add to Day</button>
                            </div>
                        </li>
                    ))}
                </ul>
            </section>

            <form className="card p-4" onSubmit={addItem}>
                <h2>Add New Item</h2>
                <label className="form-label" htmlFor="new-inbox-item">Item</label>
                <div className="input-group">
                    <input className="form-control" type="text" id="new-inbox-item" required 
                        value={newText} onChange={(e) => setNewText(e.target.value)} />
                    <button className="btn btn-primary" type="submit">Add</button>
                </div>
            </form>
        </main>
    );
}
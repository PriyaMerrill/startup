import React from 'react'; 
import { loadTasks, makeTask, saveTasks } from '../tasks';

export function Week() {
    const [tasks, setTasks] = React.useState([]);
    const [goals, setGoals] = React.useState([]);
    //controlled inputs
    const [newText, setNewText] = React.useState('');
    const [goalText, setGoalText] = React.useState('');
    const [goalMax, setGoalMax] = React.useState(1);

    //load both lists from backend once
    React.useEffect(() => {
        loadTasks().then((list) => setTasks(list));
        fetch('/api/goals')
            .then((response) => (response.status === 200 ? response.json() : []))
            .then((list) => setGoals(list));
    }, []);

    //change the list on screen and send the new list to backend
    function updateTasks(newList){
        setTasks(newList);
        saveTasks(newList);
    }
    function updateGoals(newList){
        setGoals(newList);
        fetch('/api/goals', {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(newList),
        });
    }

    function addItem(e) {
        e.preventDefault();
        updateTasks([...tasks, makeTask(newText, 'week')]);
        setNewText('');
    }
    function toggleDone(id){
        updateTasks(tasks.map((t) => (t.id === id ? {...t, done: !t.done } : t)));
    }
    function addGoal(e){
        e.preventDefault();
        updateGoals([...goals, { id: Date.now(), text: goalText, count: 0, max: Number(goalMax) }]);
        setGoalText('');
        setGoalMax(1);
    }
    function goalBump(id){
        updateGoals(goals.map((g) => (g.id === id
            && g.count < g.max ? {...g, count: g.count + 1 } : g)));
    }

    //computed list
    const weekTasks = tasks.filter((t) => t.where === 'week');

    //what shows up
    return (
        <main className="container py-4">
            <h1 className="text-center mb-4">This Week</h1>
            <div className="text-center mb-4">
                <img className="img-fluid rounded shadow-sm" src="/week-image.png" alt="Illustration of a person climbing a pencil next to a completed checklist" width="400" />
            </div>
            
            <div className="row g-4 mb-4">

                <section className="col-md-6">
                    <h2>Tasks</h2>
                    <ul className="list-group">
                        {weekTasks.length === 0 && <li className='list-group-item text-muted'>No tasks yet</li>}
                        {weekTasks.map((t) => (<li key={t.id} className='list-group-item'>
                            <input className='form-check-input me-2' type='checkbox' id={'task-' + t.id} checked={t.done} onChange={() => toggleDone(t.id)} />
                            <label className='form-check-label' htmlFor={'task-' + t.id}>{t.text}</label>
                        </li>
                        ))}
                    </ul>
                </section>

                <section className="col-md-6">
                    <h2>Weekly Goals</h2>
                    <ul className="list-group">
                        {goals.length === 0 && <li className='list-group-item text-muted'>No goals yet</li>}
                        {goals.map((g) => (<li key={g.id} className='list-group-item'>
                            <label className='form-label' htmlFor={'goal-' + g.id}>{g.text} ({g.count}/{g.max})</label>
                            <progress className='goal-progress' id={'goal-' + g.id} value={g.count} max={g.max}></progress>
                            <button className='btn btn-outline-primary btn-sm mt-2' type='button' onClick={() => goalBump(g.id)}>+1</button>
                        </li>
                        ))}
                    </ul>
                </section>
            </div>

            <div className='row g-4'>
                <div className='col-md-6'>
                    <form className='card p-4 h-100' onSubmit={addItem}>
                        <h2>Add Task</h2>
                        <label className='form-label' htmlFor='new-item'>Item</label>
                        <div className='input-group'>
                            <input className='form-control' type='text' id='new-item' required
                                value={newText} onChange={(e) => setNewText(e.target.value)}/>
                                <button className='btn btn-primary' type='submit'>Add</button>
                        </div>
                    </form>
                </div>

                <div className='col-md-6'>
                    <form className='card p-4 h-100' onSubmit={addGoal}>
                        <h2>Add Goal</h2>
                        <label className='form-label' htmlFor='new-goal'>Goal</label>
                        <input className='form-control mb-3' type='text' id='new-goal' required
                            value= {goalText} onChange={(e) => setGoalText(e.target.value)} />
                        <label className='form-label' htmlFor='new-goal-max'>Times this week</label>
                        <div className='input-group'>
                            <input className='form-control' type='number' id='new-goal-max' min='1' required
                                value={goalMax} onChange={(e) => setGoalMax(e.target.value)} />
                            <button className='btn btn-primary' type='submit'>Add</button>
                        </div>
                    </form>
                </div>
            </div>
        </main>
    );
}
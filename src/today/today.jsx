import React from 'react';
import { loadTasks, saveTasks } from '../tasks';


export function Today() {
    const [tasks, setTasks] = React.useState([]);

    //quote from a third party service
    const [quote, setQuote] = React.useState('');
    const [quoteAuthor, setQuoteAuthor] = React.useState('');

    //runs calendar and the task list
    React.useEffect(() => {
        loadTasks().then((list) => setTasks(list));
    }, []);
    
    React.useEffect(() => {
        fetch('https://quote.cs260.click')
            .then((response) => response.json())
            .then((data) => {
                setQuote(data.quote);
                setQuoteAuthor(data.author);
            })
            .catch(() => {});
    }, []);

    //change the list on screen and send the new list to the backend
    function updateTasks(newList){
        setTasks(newList);
        saveTasks(newList);
    }

    function toggleToDone(id){
        updateTasks(tasks.map((t) => (t.id === id ? {...t, done: !t.done } : t)));
    }

    //computed values
    const todayTasks = tasks.filter((t) => t.where === 'today');
    const done = todayTasks.filter((t) => t.done).length;
    const allDone = todayTasks.length > 0 && done === todayTasks.length;

    //what shows up
    return (
        <main className="container py-4">
            <h1 className="text-center mb-4">Today</h1>
            <div className="text-center mb-4">
                <img className="img-fluid rounded shadow-sm" src="/today-image.png" alt="Illustration of a person climbing a ladder made of completed tasks while working on a laptop" width="400" />
            </div>

            {quote && (
                <figure className='text-center mb-4'>
                    <blockquote className='blockquote'>
                        <p>{quote}</p>
                    </blockquote>
                    <figcaption className='blockquote-footer'>{quoteAuthor}</figcaption>
                </figure>
            )}
            <div className="row g-4">

                <section className="col-md-8 mx-auto">
                    <h2>Today's Tasks</h2>
                    <ul className="list-group mb-3">
                        {todayTasks.length === 0 && <li className='list-group-item text-muted'>Nothing planned yet. Get something from the Inbox</li>}
                        {todayTasks.map((t) => (
                            <li key={t.id} className='list-group-item'>
                                <input className='form-check-input me-2' type='checkbox' id={'today-task-' + t.id}
                                    checked={t.done} onChange={() => toggleToDone(t.id)} />
                                <label className='form-check-label' htmlFor={'today-task-' + t.id}>{t.text}</label>
                            </li>
                        ))}
                    </ul>

                    {todayTasks.length > 0 && (
                        <div className={allDone ? 'alert alert-success' : 'alert alert-info'} role='alert'>
                            {allDone ? 'Everything is done for today!' : done + ' of ' + todayTasks.length + ' tasks done'}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
import React from 'react';

//hard coded version with my roommates names
const people = ['Kyana', 'Madi', 'Keira', 'Priya'];
const toDos = ['clean stove', 'mop floor', 'vacuum living room', 'clean basement'];

//stand in way for groups to assign jobs
function fakeMessage(){
    const who = people[Math.floor(Math.random()*people.length)];
    const what = toDos[Math.floor(Math.random() * toDos.length)];
    return { id: Date.now(), text: who + ' now done "' + what + '."' };
}

export function Groups() {
    const [groupTasks, setGroupTasks] = React.useState([]);
    const [newText, setNewText] = React.useState('');
    const [listActivity, setListActivity] = React.useState([]);
    //open WebSocket between renders without a re render
    const socketRef = React.useRef(null);
    //true when WebSocket is connected
    const [connected, setConnected] = React.useState(false);

    //effects
    //load the shared list from the backend once
    React.useEffect(() => {
        fetch('/api/group')
            .then((response) => (response.status === 200 ?
        response.json() : []))
            .then((list) => setGroupTasks(list));
    }, []);
    //open a websocket to the backend once
    React.useEffect(() => {
        //my local is on http
        const protocol = window.location.protocol === 'http:' ? 'ws' : 'wss';
        const socket = new WebSocket(`${protocol}:
            //${window.location.host}/ws`);
        socketRef.current = socket;
        socket.onopen = () => setConnected(true);
        socket.onclose = () => setConnected(false);
        //cleanup; stop listening and close
        return () => {
            socket.onclose = null;
            socket.close();
        };
    }, []);
    //get a fake message every 4 seconds
    React.useEffect(() => {
        const timer = setInterval(() => {
            setListActivity((old) => [fakeMessage(), ...old].slice(0,5));
        }, 4000);
        return () => clearInterval(timer);
    }, []);
    //change the list on screen and send the new list to backend
    function updateGroup(newList){
        setGroupTasks(newList);
        fetch('/api/group', {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(newList),
        });
    }
    
    function addItem(e){
        e.preventDefault();
        updateGroup([...groupTasks, { id: Date.now(), text: newText, done: false}]);
        setNewText('');
    }
    function toggleToDone(id){
        updateGroup(groupTasks.map((t) => (t.id === id ? {
            ...t, done: !t.done } : t)));
    }


    //what shows up
    return (
        <main className="container py-4">
            <h1 className="text-center mb-4">Group Lists</h1>
            <div className="text-center mb-4">
                <img className="img-fluid rounded shadow-sm" src="/groups-image.png" alt="Illustration of a group celebrating a shared checklist of completed tasks" width="400" />
            </div>

            <div className="row g-4">
                <section className="col-md-6">
                    <h2>Roommates</h2>
                    <ul className="list-group mb-3">
                        {groupTasks.length === 0 && <li className='list-group-item text-muted'>No group tasks yet</li>}
                        {groupTasks.map((t) => (
                            <li key={t.id} className='list-group-item'>
                                <input className='form-check-input me-2' type='checkbox' id={'group-task-' + t.id} checked={t.done} onChange={() => toggleToDone(t.id)} />
                                <label className='form-check-label' htmlFor={'group-task-' + t.id}>{t.text}</label>
                            </li>
                        ))}
                    </ul>

                    <form className='card p-4' onSubmit={addItem}>
                        <label className='form-label' htmlFor='new-group-item'>Add to group list</label>
                        <div className='input-group'>
                            <input className='form-control' type='text' id='new-group-item' required
                                value={newText} onChange={(e) => setNewText(e.target.value)} />
                            <button className='btn btn-primary' type='submit'>Add</button>
                        </div>
                    </form>
                </section>

                <section className="col-md-6">
                    <h2>Live Activity</h2>
                    <p className="text-muted small">{connected ? 'Connected. Activity from others shows here.' : 'Not connected'}</p>
                    <div className="list-group">
                        {listActivity.length === 0 && <div className='list-group-item text-muted'>Waiting for activity...</div>}
                        {listActivity.map((a) => (
                            <div key={a.id} className='list-group-item activity-item'>{a.text}</div>
                        ))}
                    </div>
                </section>
            </div>
        </main>
    );
}
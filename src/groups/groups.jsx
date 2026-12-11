import React from 'react';

export function Groups() {
    const [groupTasks, setGroupTasks] = React.useState([]);
    const [newText, setNewText] = React.useState('');
    const [listActivity, setListActivity] = React.useState([]);
    //open WebSocket between renders without a re render
    const socketRef = React.useRef(null);
    //true when WebSocket is connected
    const [connected, setConnected] = React.useState(false);

    //get the shared list from the backend
    function loadGroup(){
        fetch('/api/group')
            .then((response) => (response.status === 200 ? response.json() : []))
            .then((list) => setGroupTasks(list));
    }

    //effects
    //load the shared list once
    React.useEffect(() => {
        loadGroup();
    }, []);

    //open a websocket to the backend once
    React.useEffect(() => {
        //my local is on http
        const protocol = window.location.protocol === 'http:' ? 'ws' : 'wss';
        const socket = new WebSocket(`${protocol}://${window.location.host}/ws`);
        socketRef.current = socket;
        socket.onopen = () => setConnected(true);
        socket.onclose = () => setConnected(false);
        //a message from another user arrived
        socket.onmessage = (event) => {
            const msg = JSON.parse(event.data);
            //newest on top, keep 5
            setListActivity((old) => [{ id: Date.now(), text: msg.text }, ...old].slice(0, 5));
            //their change is saved by now, so get the new list
            loadGroup();
        };
        //cleanup; stop listening and close
        return () => {
            socket.onclose = null;
            socket.close();
        };
    }, []);

    //tell everyone else what this user just did
    function announce(text){
        const socket = socketRef.current;
        if (socket && socket.readyState === WebSocket.OPEN){
            const name = localStorage.getItem('username') || 'Someone';
            socket.send(JSON.stringify({ text: name + ' ' + text }));
        }
    }

    //change the list on screen, save it, then tell everyone else
    async function updateGroup(newList, whatHappened){
        setGroupTasks(newList);
        await fetch('/api/group', {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(newList),
        });
        announce(whatHappened);
    }

    function addItem(e){
        e.preventDefault();
        updateGroup([...groupTasks, { id: Date.now(), text: newText, done: false}], 'added "' + newText + '"');
        setNewText('');
    }

    function toggleToDone(id){
        const task = groupTasks.find((t) => t.id === id);
        const newList = groupTasks.map((t) => (t.id === id ? {...t, done: !t.done } : t));
        updateGroup(newList, (task.done ? 'unchecked "' : 'finished "') + task.text + '"');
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
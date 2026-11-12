import React from 'react';

export function Login({username, onAuthChange}) {
    //react owns the text box value and constantly updates it
    const [inputName, setName] = React.useState('');
    const [inputPassword, setPassword] = React.useState('');

    function submitted(e){
        //stop browser deafult full page reload when user submits
        e.preventDefault();
        //remember who is logged in
        localStorage.setItem('username', inputName);
        //tell App someone logged in
        onAuthChange(inputName);
    }

    function loggingOut(){
        localStorage.removeItem('username');
        onAuthChange('');
    }

    //logged in users see welcome and not login forms
    if(username){
        return (
            <main className='container py-4 text-center'>
                <h1>Doable</h1>
                <p className='lead'>Welcome {username}</p>
                <button className='btn btn-secondary' type='button' onClick={loggingOut}>Logout</button>
            </main>
        );
    }
    return (
        <main className="container py-4">
            <div className="text-center mb-4">
                <h1>Doable</h1>
                <p className="lead">Turn everything you have going on into a realistic plan</p>
                <img className="img-fluid rounded shadow-sm" src="/login-image.png"
                alt="Illustration of a person balancing many tasks at once — checklist, calendar, and laptop — while riding a clock" width="400" />
            </div>
            <div className="row g-4">
                <div className="col-md-6">
                    <form className="card p-4 h-100" onSubmit={submitted}>
                        <h2>Login</h2>
                        <label className="form-label" htmlFor="login-username">Username</label>
                        <input className="form-control mb-3" type="text" id="login-username" required 
                            value = {inputName} onChange={(e) => setName(e.target.value)}/>
                        <label className="form-label" htmlFor="login-password">Password</label>
                        <input className="form-control mb-3" type="password" id="login-password" required
                            value = {inputPassword} onChange={(e) => setPassword(e.target.value)}/>
                        <button className="btn btn-primary" type="submit">Sign In</button>
                    </form>
                </div>
                <div className="col-md-6">
                    <form className="card p-4 h-100" onSubmit={submitted}>
                        <h2>Create Account</h2>
                        <label className="form-label" htmlFor="create-username">Username</label>
                        <input className="form-control mb-3" type="text" id="create-username" required
                            value={inputName} onChange={(e) => setName(e.target.value)}/>
                        <label className="form-label" htmlFor="create-password">Password</label>
                        <input className="form-control mb-3" type="password" id="create-password" required
                            value={inputPassword} onChange={(e) => setPassword(e.target.value)}/>
                        <button className="btn btn-success" type="submit">Sign Up</button>
                    </form>
                </div>
            </div>
        </main>
    );
}
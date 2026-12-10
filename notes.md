# CS 260 Notes

This file represents what I have learned about web programming.

I love web programming

- [My startup](https://startup.cs260.click)
- [My simon](https://simon.cs260.click)

## Helpful links

- [Course instruction](https://github.com/webprogramming260)
- [Canvas](https://byu.instructure.com)
- [MDN](https://developer.mozilla.org)

## AWS

Interesting things I have learned about AWS

## HTML

- **Every page has the same basic skeleton**: 
    - '<!DOCTYPE html>` tells the browser to use modern HTML5 rules
    - `<head>` holds metadata- nothing visible
    - `<body>` holds everything the user sees
- **HTML comments are '<!-- like this -->'**
- **semantic landmarks over divs**: <header> is top intro content, <nav> is links around, <main> is page's content, <footer> is metadata about the page
- **label for ="id" matched to an <input id="id"> conects the two** clicking the label focuses the input and screen readers announce the field's purpose
- **'<ul>' vs '<ol>'** using <ul> cause any item could be done first, its just a collection
- **<progress value ='x' max='y'>** HTML element for showing partial completion toward a goal, cooler for progress indicating
- **<section>** groups a distinct and self contained chunk of content that has its own heading. Im using it to separate conceptually different groupings even if they're both lists
- This phase is structure and placeholders only, just visible placements for where stuff will go
- **'<table>' is for table style data** rows and columns where each column is something consistent across rows
- **'<thead>' and '<tbody>'** split a table into its header rows and its data rows. keeps the label row different from content that is not a part of the table
- **<caption>** describes what the table is for. shows above the table
- **<img src=> alt=""** src points to the image file. I found it eaiest to have it be in the project folder. alt is text that shows up if the image doesn't load. 
- **Sizing images in HTML with no CSS** set just the width attribute on img
- I will change how I deal with images when we get to CSS phase
- **span** a basic inline container. I used it to group text I will go back to later. There is nothing specifc to tag right now. generic for just one line
- **button type** button vs submit. submit triggers submissions. button does nothing on its own.
- **forms** any place the user types something in and adds it uses the same <form> + <label> + <input> + submit<button> pattern

## CSS
- Bootstrap's <link> only resets the base elements. Components (navbar, cards, buttons) need classes.
- Your own styles.css link goes after Bootstrap's so your rules win.
- A <link> tag belongs in the <head> and never in a .css file, and the script tag goes before </body>.
- Bootstrap's grid is flexbox, and col-md-6 means "half width from tablet size up, stacked on phones".
- An unclosed </div> won't always show an error, but it can quietly break layouts.
- An imported font has to be linked in the HTML, or font-family just falls back to the next option.

## React
- The big idea of this is that right now the browser loads a different .html file for each page
- With React there is just one html and JavaScript swaps which compeonent shows up based on the url
- each page becomes a function that returns JSX
- JSX is HTML written inside JavaScript

**steps I plan to take**
- Clone simon css and deploy
- set up Vite in startup
- Redo Bootstrap
- Make React work
- Make the App component
- Reorganize everything into Vite layout
- Stub the components and the router
- Move the real HTML into each component; router
- Convert each view
- Deploy

- React turns the site into a one page app with one index.html and JavaScript fills it in
- Every page is just a component swapped into that one div
- index.jsx is the bridge; it finds the root dive and renders App into it
- Vite is what builds everything
- Vite is a dev dependency cause it never ships to the browser
- React and Bootstrap are regular dependencies because they do ship to the browser
- node modules and dist go in gitignore cause they arent soure code
- JSX is html inside JavaScript
- There are some renames when swithing html to jsx
- React only controls what's inside the root div
- Files in public/ are copied and then served from the site roo
- Bootstrap is imported from node modules in app jsx instead of a CDN, Vite bundles it together and that version is pinned in package.json
- Component names have to be capatilized
- NavLink adds the active class on its own
- A * route catches any unknown URL
- The server now needs the built bundle and not raw files so deploy script changes
- Porting is doing one page at a time

## React pt 2
- Simon
- useState: variable React watches, when you change it with its setter React draws the component. 
- useEffects: run the code when the component first shows up. load saved data from localStorage
- Lifting state up means if two components need the same information, the state lives in their shared parent and gets passed down as props.

Doable using this:
- App: holds the logged in username
- Login: the two forms actually read what you typed, save the username to localStorage, and tell App
- Inbox: the list of unsorted itens is state. The Add form appends to it. "add to week" and "add to day" move an item out of the inbox and into another page's list
- Week: tasks with checkboxes that toggle, goals with progress you can bump, and an Add form
- Today: the calendar table stays hard coded. Tasks toggle. The green alert computes its numbers from state
- Groups: checkboxes toggle. Live Activity feed gets a new fakes message every few seconds through setInterval

- useState is a variable React checks. changes with its setter and then React redraws that component
- useEffect runs the code when the component first shows up. here loads saved data from localStorage 
- lifting state up means if two components need the same information, the state lives in the shared parent and gets paassed down as props

in Doable pages:
- App- holds logged in username or nothing.
- Login- two forms actually read what is typed, save the username to localSotrage, tell App
- Inbox- list of unsorted items is state. The Add form appends to it. Add to Week and Add to Day move an item out of inbox to another page's list
- Week- tasks with checkboxes toggle, goals progress can bump, has an add form
- Today- calendar table doesn't work yet. tasks toggle. green alert computes its numbers from state
- Groups- checkboxes toggle. Live Activity wont work yet

- I want to have one list shared in localStorage
- Each task is here and Inbox, Week, and Today share the list
- each task has a where field for which page it goes to

- state arrays get replaced with a new copy
- it isnt changed in place
- map is how a list in state becomes a list on screen

-Today now has calendar events come from getCalendar() loaded once by a useEffect
-Groups now uses setInterval to show a pretend live activity

-useEffect now has more than one use

lessons from my bugs:
- Controlled inputs. an input needs both value={} and onCHange={} or react doesnt know what was typed
- Forms. a form needs onSubmit and the handler needs to prevent default or the page reloads
- a blank white page maeans a runtime error
- a syntax error really can break the whole build
- Timers and state. Inside setInterval use setX((old)=>...) so the timere sees more than the list as it was when the timer started


## Service
Simon section:
-main idea
-  project is basically two apps in one repo. the frontend in the root and the backend in service. each has its own package.json
- Simon bakend uses port 3000 startup will use port 4000

-Express:
- express() makes the app and app.listen(port) starts it
- app.use(express.json()) turns request body into req.body
- app.use(cookieParser()) gives req.cookies
- app.use(express.static('public)) serves the built frontend files
- a router can put every endpoint under /api to keep them separate from page requests
- middleware is a function that runs before the endpoint and either calls next() to keep going or sends a response to stop

-Login and auth:
- passwords never stored the way they are typed
- bcrypt.hash scrambles them and bcrypt.compare checks the login attempt compared to the hash
- logging in makes a random token with uuid.v4() which is sent to the browser in a cookie
- the cookie is httpOnly, secure, and sameSite strict
- verifyAuth is middleware that looks up the user by the token in the cookie and returns 401 if none there
- logougt deletes the token and clears the cookie

Frontend:
- fetch('/api/) replaces localStorage for saving and loading
- a POST needs method, a headers content type of json, and body
- fetch inside useEffect can load data once when the page opens

Running it:
- two servers run at once
- node for backend and vite on 5173 for frontend
- vite.config.js gives anything starting with /apu to the backend from vite

startup:
- node does not reload on its own
- backticks are typically used for ${} not quotes
- now need two terminals running while developing: one backend and one for vite
- verifyAuth is between the path and the endpoint function. That position is what protects the endpoint since it runs first and decides whether to call next()

fetch:
- fetch doesn't fail on a 401 or 409. It only fails when the network is down so check response.status manually
- response.json() is how you read the body the server sent including the error message
- A function marked async always returns a promise. You can't put it straight into useState so the state starts empty and gets filled in with .then inside a useEffect

saving problem:
- a useEffect that saves on [tasks] also runs once when the page opens while the list is still empty. With a server that would overwrite the real list before it loads
- the fix was an updateTasks helper that sets the state and sends the list to the backend and called only when the user does something

backend design choices:
- verifyAuth saves the user on req.user which is how each endpoint knows whose list to return
- tasks and goals are stored per username and the group list is one list everyone shares
- PUT replaces the whole list and GET reads it
- Status codes you used: 400 missing fields, 401 not logged in or wrong password, 409 name taken, 204 logout with no body
- The wrong password message is the same whether the username exists or not so nobody can find out which usernames are real

third party and deploy:
- a third party call uses the full https:// address and goes straight from the browser to that service. endpoints start with /api and go to your backend
- the fallback route that sends index.html for unknown paths is what makes a refresh on /week work in production
- the cookie is marked secure
- curl with -c cookies.txt -b cookies.txt saves and sends the cookie, which is how to test a protected endpoint from terminal
- deployService.sh replaces deployReact.sh because it uploads the backend too and restarts it with pm2

## Database
Atlas setup:
- MongoDB Atlas is a hosted database so there is nothing to install on the server
- clusters hold databases, a database holds collections, a collection holds documents (JSON objects)
- network access is a firewall. 0.0.0.0/0 allows any address and AWS server needs this
- data protected by username and password
- hostname is part of the connection string

Keeping credentials out of Github:
- dbConfig.json holds hostname, userName, and password
- it's listed in .gitignore
- deployService.sh copies service/*.json to the server so the file reaches production

Connecting:
- new MongoClient(url) then client.db('doable) then db.collection('user)
- database and collections are created automatically on first insert
- ping on startup and exit if it fails so a bad password shows up right away instead of on the first request
- template strings need backticks!!!

Calls I used:
- findOne- returns one document or null
- insertOne- adds a document and gives it an _id
- updateOne- changes fields on a matching document
- $unset- removes a field, used to delete the token on logout
- {upsert: true}- means update if it exists, insert if it doesn't

How my data is shaped:
- user: one document per user with username, hashed password, and token
- tasks and goals: one document per user {username, list}
- group: one shared document {name: 'shared', list}

Testing and debugging
- curl -c file saves the cookies, curl -b file sends it back
- main test is save data, restart the server, and the data is still there
- atlas browse collections shows exactly what is stored


## WebSocket
- when somoene adds or checks off a task on the Groups page everyone else on that page sees a real message in LiveActivity
- list updates without a refresh
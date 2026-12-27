
const gamesContainer = document.querySelector(".games-container");
const searchForm = document.querySelector(".search-container");
const searchInput = document.querySelector("#search-input");
const genreFilter = document.querySelector("#genre-filter");
const featuredBtn = document.querySelector("#featured-btn");




async function getGames(searchTerm = "", genre = ""){
    gamesContainer.classList.add("sinking");

    await new Promise(resolve => setTimeout(resolve, 400));
    let url = "http://127.0.0.1:3000/games";
    if(searchTerm || genre){
        const params = new URLSearchParams({
            term: searchTerm,
            genre: genre
        });
        url = `http://127.0.0.1:3000/search?${params}`;
    }
    try{
        console.log("Request URL:", url);

        const response = await fetch(url);
        console.log("Response status:", response.status);
        
        if(!response.ok){
            throw new Error("Unable to retrieve games");
        }

        const data = await response.json();
        const games = data.featured_win ?? data;

        if(games.length === 0){
            gamesContainer.textContent = "No matching games found.";
            return;
        }

        console.table(games.map(game =>({
            id:game.id,
            name:game.name
        })));

        console.log("Raw API data:", data);
        console.log("Games array:", games);
        console.log("Number of games:", games.length);
        console.log("First game", games[0]);

        console.log(games);
    

    
    gamesContainer.innerHTML = games.map(game =>`
        <div class="game-card" data-id="${game.id}">
        
        <div class="fortune-orb">
        <img src = "${game.header_image}" alt="${game.name}">
        </div>
        
        <h2>${game.name}</h2>
        
        <p>Game ID: ${game.id}</p>

        <h2>${game.name}</h2>

        <p class="player-count">Loading Players...</p>

        <p>Game ID: ${game.id}</p>
        
        </div>
        `).join("");
        const cards = gamesContainer.querySelectorAll(".game-card");

        cards.forEach(card => {
            const gameId = card.dataset.id;
            const playerCount = card.querySelector(".player-count");

            getPlayerCount(gameId, playerCount);
        });
        
        console.log("Cards rendered:", gamesContainer.children.length);
        
    }catch(error){
    console.error(error);
    gamesContainer.textContent = "Unable to retrieve games."}
    finally{
    gamesContainer.classList.remove("sinking");
    }
}

    gamesContainer.addEventListener("click", (event) =>{
        const card = event.target.closest(".game-card");

        if(!card) return;

        const gameId = card.dataset.id;

        console.log(gameId);
    });
    searchForm.addEventListener("submit", (event)=>{
        event.preventDefault();

        const searchTerm = searchInput.value.trim();
        const genre = genreFilter.value;

        console.log("Search term:", searchTerm);
        console.log("Genre:", genre);

        getGames(searchTerm, genre);
    });

    featuredBtn.addEventListener("click", () =>{
        searchInput.value = "";
        genreFilter.value = "";

        getGames();
    });

    genreFilter.addEventListener("change", () =>{
        const searchTerm = searchInput.value.trim();
        const genre = genreFilter.value;

        getGames(searchTerm, genre);
    });

    async function getPlayerCount(gameId, element){
        try{
            const response = await fetch(
                `http://127.0.0.1:3000/players/${gameId}`
            );
            if(!response.ok){
                throw new Error("unable to retrieve player count");
            }

            const data = await response.json();

            element.textContent = `${data.players.toLocaleString()} playing now`;
        }catch(error){
            console.error(error);
            element.textContent = "Player count unavailable";
        }
    }
   

getGames();

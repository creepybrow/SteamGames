const express = require("express");
const cors = require("cors");
const cheerio = require("cheerio");
const path = require("path");

const app = express();
app.use(express.static(path.join(__dirname, "public")));

app.use(cors({origin: "http://127.0.0.1:5500"}));

app.get("/games", async(req, res) =>{
    const response = await fetch("https://store.steampowered.com/api/featured");
    const data = await response.json();

    res.json(data);
});

app.get("/players/:id", async (req, res) =>{
    try{
        const gameId = req.params.id;
        const response = await fetch(
            `https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=${gameId}`
        );

        if(!response.ok){
            throw new Error(`Steam API error: ${response.status}`);
        }
        const data = await response.json();

        res.json({
            players: data.response.player_count
        });
    }catch(error){
        console.error(error);
        res.status(502).json({
            message: "unable to retrieve player count"
        });
    }
})

app.get("/search", async(req, res) =>{
    try{
        const term = req.query.term || "";
        const genre = req.query.genre || "";

        const params = new URLSearchParams({
            term: term,
            category1: "998",
            start: "0",
            count: "24",
            infinite: "1",
            cc: "US",
            l: "english"
        });
        if(genre){
            params.set("tags", genre);
        }
        const response = await fetch(
            `https://store.steampowered.com/search/results/?${params}`
        );
        console.log("Steam search URL:", params.toString());
        if(!response.ok){
            throw new Error("Steam search failed");
        }
        const data = await response.json();

        if(typeof data.results_html !== "string"){
            throw new Error("Unexpected Steam response");
        }
        const $ = cheerio.load(data.results_html);
        const games = [];

        console.log("Steam results:", data.total_count);
        console.log("Rows found:", $(".search_result_row").length);
        console.log("First row:", $(".search_result_row").first().html());
    

        $(".search_result_row").each((index, element)=>{
            const id = $(element).attr("data-ds-appid");
            const name = $(element).find(".title").text().trim();
            const image = $(element).find("img").first().attr("src");

            console.log("Game ID:", id);
            console.log("Game name:", name);

            if(!id || !name || !/^\d+$/.test(id)) return;
            if(term && !name.toLowerCase().includes(term.toLocaleLowerCase()))return;

            games.push({
                id:id,
                name:name,
                header_image: image ||
                `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${id}/header.jpg`
            });
        });
        res.json(games);
    }
    catch(error){
        console.error(error);
        res.status(500).json({
            message:"Unable to retrieve games"
        });
    }
});



const PORT = 3000;

app.listen(PORT, () =>{
    console.log(`Website: http://127.0.0.1:5500`);
    console.log(`Featured games: http://127.0.0.1:${PORT}/games`);
    console.log(`search text: http:http://127.0.0.1:${PORT}/search?term=Madden`);
});
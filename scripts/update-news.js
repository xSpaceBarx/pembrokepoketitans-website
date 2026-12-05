const axios = require("axios");
const fs = require("fs");

(async () => {

    const response = await axios.get(
        "https://api.rss2json.com/v1/api.json?rss_url=https://pokemongohub.net/feed/"
    );

    const news = response.data.items
        .slice(0,6)
        .map(item => ({

            title: item.title,

            link: item.link,

            date: item.pubDate,

            description:
                item.description
                    .replace(/<[^>]*>/g,"")
                    .replace(/\s+/g," ")
                    .trim()
                    .substring(0,140) + "...",

            image:
    item.thumbnail ||
    "assets/images/resources/gohub-placeholder.png"

        }));

    fs.writeFileSync(
        "data/news.json",
        JSON.stringify({ news }, null, 2)
    );

    console.log("Updated", news.length, "articles.");

})();

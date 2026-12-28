const moviename = document.querySelector("input[type='search']");
const form = document.querySelector("form");
const displaymovies = document.querySelector(".movies");
const loadbtn = document.querySelector("#loadbtn");
const resultsTitle = document.querySelector("#resultsTitle");
const resultCount = document.querySelector("#resultCount");

const API_KEY = "fb8a0d8e";
const API_URL = "https://www.omdbapi.com/";

let currentMovie = "english";
let page = 1;

function escapeHTML(value = "") {
    return String(value).replace(/[&<>'"]/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "'": "&#39;",
        '"': "&quot;"
    })[character]);
}

function posterFor(movie) {
    if (movie.Poster && movie.Poster !== "N/A") {
        return movie.Poster;
    }

    return "https://placehold.co/500x750/111111/ef4444?text=No+Poster";
}

function showMessage(message, isError = false) {
    displaymovies.innerHTML = `
        <div class="col-span-full rounded-xl border border-white/10 bg-zinc-950 p-8 text-center text-sm ${
            isError ? "text-red-400" : "text-gray-400"
        }">
            ${escapeHTML(message)}
        </div>
    `;
}

function createMovieCard(movie) {
    const div = document.createElement("article");

    div.className =
        "movie group cursor-pointer overflow-hidden rounded-xl border border-white/10 bg-zinc-950 transition duration-300 hover:-translate-y-1 hover:border-red-600/60 hover:shadow-xl hover:shadow-red-950/20";

    div.dataset.id = movie.imdbID;
    div.tabIndex = 0;
    div.setAttribute("role", "link");
    div.setAttribute("aria-label", `View details for ${movie.Title}`);

    div.innerHTML = `
        <div class="relative aspect-[2/3] overflow-hidden bg-zinc-900">

            <img
                class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                src="${posterFor(movie)}"
                alt="${escapeHTML(movie.Title)} poster"
                loading="lazy"
            >

            <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>

            <span class="absolute bottom-3 left-3 rounded bg-black/70 px-2 py-1 text-xs text-gray-300">
                ${escapeHTML(movie.Type || "Movie")}
            </span>

        </div>

        <div class="p-4">
            <h3 class="truncate font-semibold text-white">
                ${escapeHTML(movie.Title)}
            </h3>

            <p class="mt-1 text-sm text-gray-500">
                ${escapeHTML(movie.Year)}
            </p>
        </div>
    `;

    return div;
}

function appendMovies(movies) {
    movies.forEach((movie) => {
        displaymovies.append(createMovieCard(movie));
    });
}

async function fetchMovies(search, requestedPage = 1) {
    const response = await fetch(
        `${API_URL}?apikey=${API_KEY}&type=movie&s=${encodeURIComponent(search)}&page=${requestedPage}`
    );

    if (!response.ok) {
        throw new Error("Unable to contact the movie service.");
    }

    return response.json();
}

async function loadInitialMovies() {
    showMessage("Loading movies...");

    try {
        const data = await fetchMovies(currentMovie, 1);

        displaymovies.innerHTML = "";

        if (data.Response === "True") {
            appendMovies(data.Search);

            resultCount.textContent = `${data.totalResults} results`;
            loadbtn.classList.remove("hidden");
        } else {
            showMessage(data.Error || "No movies found.", true);
            loadbtn.classList.add("hidden");
        }

    } catch (error) {
        showMessage(
            "Could not load movies. Please check your connection and try again.",
            true
        );

        loadbtn.classList.add("hidden");
    }
}

async function searchMovies(search) {
    currentMovie = search.trim();
    page = 1;

    resultsTitle.textContent = `Results for “${currentMovie}”`;
    resultCount.textContent = "";

    loadbtn.classList.add("hidden");
    showMessage("Searching...");

    try {
        const data = await fetchMovies(currentMovie, page);

        displaymovies.innerHTML = "";

        if (data.Response === "True") {
            appendMovies(data.Search);

            resultCount.textContent = `${data.totalResults} results`;
            loadbtn.classList.remove("hidden");
        } else {
            showMessage(data.Error || "No movies found.", true);
        }

    } catch (error) {
        showMessage("Could not search right now. Please try again.", true);
    }
}

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const search = moviename.value.trim();

    if (search) {
        searchMovies(search);
    }
});

function openMovie(event) {
    const movie = event.target.closest(".movie");

    if (movie) {
        location.href = `movie-detail.html?id=${movie.dataset.id}`;
    }
}

displaymovies.addEventListener("click", openMovie);

displaymovies.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openMovie(event);
    }
});

loadbtn.addEventListener("click", async () => {
    page += 1;

    loadbtn.disabled = true;
    loadbtn.textContent = "Loading...";

    try {
        const data = await fetchMovies(currentMovie, page);

        if (data.Response === "True") {
            appendMovies(data.Search);
        } else {
            loadbtn.classList.add("hidden");
        }

    } catch (error) {
        page -= 1;
        resultCount.textContent = "Could not load more results";

    } finally {
        loadbtn.disabled = false;
        loadbtn.textContent = "Load more movies";
    }
});

loadInitialMovies();
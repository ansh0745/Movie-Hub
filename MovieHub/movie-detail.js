const params = new URLSearchParams(location.search);
const imdbID = params.get("id");

const moviecard = document.querySelector(".movieCard");
const backbtn = document.querySelector(".backhome");

const API_KEY = "fb8a0d8e";
const API_URL = "https://www.omdbapi.com/";

backbtn.addEventListener("click", () => {
    location.href = "index.html";
});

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

async function getDetails(id) {
    const response = await fetch(
        `${API_URL}?i=${encodeURIComponent(id)}&apikey=${API_KEY}&plot=full`
    );

    if (!response.ok) {
        throw new Error("Unable to contact the movie service.");
    }

    return response.json();
}

function showError(message) {
    moviecard.innerHTML = `
        <div class="mx-auto max-w-3xl px-6 py-24 text-center">

            <p class="text-red-500">
                ${escapeHTML(message)}
            </p>

            <a
                href="index.html"
                class="mt-5 inline-block rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700"
            >
                Back to search
            </a>

        </div>
    `;
}

async function renderDetails() {
    if (!imdbID) {
        showError("No movie was selected.");
        return;
    }

    moviecard.innerHTML = `
        <p class="p-8 text-center text-gray-400">
            Loading movie details...
        </p>
    `;

    try {
        const data = await getDetails(imdbID.trim());

        if (data.Response !== "True") {
            showError(data.Error || "Movie details could not be found.");
            return;
        }

        const title = escapeHTML(data.Title);
        const poster = posterFor(data);

        moviecard.innerHTML = `
        <section class="relative isolate min-h-[calc(100vh-65px)] overflow-hidden">

            <div class="absolute inset-0 -z-20">
                <img
                    class="h-full w-full object-cover object-center opacity-35 blur-[1px] lg:opacity-45"
                    src="${poster}"
                    alt=""
                >
            </div>

            <div class="absolute inset-0 -z-10 bg-gradient-to-b from-black/45 via-black/80 to-black"></div>

            <div class="absolute inset-0 -z-10 bg-gradient-to-r from-black/80 via-black/35 to-black/70"></div>

            <div class="mx-auto grid max-w-7xl items-center gap-8 px-6 py-12 sm:px-10 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-14 lg:px-14 lg:py-20">

                <div class="mx-auto w-52 overflow-hidden rounded-xl border border-white/20 shadow-2xl shadow-black/80 sm:w-60 lg:mx-0 lg:w-full">

                    <img
                        class="aspect-[2/3] h-auto w-full object-cover"
                        src="${poster}"
                        alt="${title} poster"
                    >

                </div>

                <div class="max-w-3xl">

                    <p class="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-red-500">
                        Movie details
                    </p>

                    <h2 class="text-4xl font-black uppercase leading-tight tracking-tight text-white drop-shadow-lg sm:text-5xl lg:text-7xl">
                        ${title}
                    </h2>

                    <div class="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm text-gray-300">

                        <span>
                            ${escapeHTML(data.Released || "Release unknown")}
                        </span>

                        <span>
                            • ${escapeHTML(data.Runtime || "Runtime unknown")}
                        </span>

                        <span>
                            • ${escapeHTML(data.Genre || "Genre unknown")}
                        </span>

                        <span>
                            • IMDb ${escapeHTML(data.imdbRating || "N/A")}
                        </span>

                    </div>

                    <p class="mt-6 max-w-2xl text-base leading-7 text-gray-200 drop-shadow-md sm:text-lg">
                        ${escapeHTML(data.Plot || "No plot summary is available for this movie.")}
                    </p>

                    <div class="mt-8">

                        <a
                            class="inline-block rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
                            href="https://www.imdb.com/title/${encodeURIComponent(imdbID)}"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            View on IMDb
                        </a>

                    </div>

                    <div class="mt-10 grid max-w-2xl grid-cols-1 gap-5 border-t border-white/15 pt-6 text-sm sm:grid-cols-2 lg:grid-cols-3">

                        <div>
                            <p class="text-gray-500">Director</p>
                            <p class="mt-1 text-gray-200">
                                ${escapeHTML(data.Director || "N/A")}
                            </p>
                        </div>

                        <div>
                            <p class="text-gray-500">Writer</p>
                            <p class="mt-1 text-gray-200">
                                ${escapeHTML(data.Writer || "N/A")}
                            </p>
                        </div>

                        <div>
                            <p class="text-gray-500">Language</p>
                            <p class="mt-1 text-gray-200">
                                ${escapeHTML(data.Language || "N/A")}
                            </p>
                        </div>

                        <div class="sm:col-span-2 lg:col-span-3">
                            <p class="text-gray-500">Cast</p>
                            <p class="mt-1 text-gray-200">
                                ${escapeHTML(data.Actors || "N/A")}
                            </p>
                        </div>

                    </div>
                </div>
            </div>
        </section>
        `;

    } catch (error) {
        showError(
            "Could not load movie details. Please check your connection and try again."
        );
    }
}

renderDetails();
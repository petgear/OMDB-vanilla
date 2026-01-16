
  let currentPage = 1;
  let totalPages = 1;
  let currentQuery = "";

  let inputSearch = document.getElementById("input-search");

  inputSearch.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      currentQuery = inputSearch.value.trim();
      currentPage = 1;
    loadMovies(currentPage, currentQuery);
    }
  });

  inputSearch.addEventListener("input", (event) => {
    if (inputSearch.value) {
    findBtn.disabled = false;
    } else {
    findBtn.disabled = true;
    }
  });

  let movieContainer = document.getElementById("movies");
  
  let findBtn = document.getElementById("find-btn");
  findBtn.disabled = true;
  findBtn.addEventListener("click", () => {
    currentQuery = inputSearch.value.trim();
    currentPage = 1;
    loadMovies(currentPage, currentQuery);
  });

    async function loadMovies (currentPage, currentQuery) {
      document.getElementById('pagination').innerHTML = '';
      movieContainer.innerHTML = "";
      let query = encodeURIComponent(currentQuery);
      let url = `https://www.omdbapi.com/?apikey=eefdbc41&s=${query}&type=movie&page=${currentPage}`;
      try {
        if (!query.trim()) {
          movieContainer.textContent = "Введите название фильма!";
          return;
      }
      movieContainer.textContent = "Загрузка..."
      let res = await fetch(url);
      let data = await res.json(); 
      
      let movies = data.Search;
      if (!movies || movies.length === 0) {
        movieContainer.textContent = "Ничего не найдено!";
        return;
      }
      console.log(movies);
      totalPages = Math.min(Math.ceil(Number(data.totalResults) / 10), 10);
      createNavigation(currentPage, totalPages);
      movieContainer.textContent = "";
      movies.forEach(movie => createMovie(movie));

      } catch (err) {
      console.log("Ошибка запроса", err);
    }
  }


    function createMovie(movie) {
      let article = document.createElement("article");
      article.classList.add("article");
      article.addEventListener("click", () => openModal(movie.imdbID));

      let posterDiv = document.createElement("div");
      posterDiv.classList.add("poster-container")
      article.append(posterDiv);

      let img = document.createElement("img");
      img.classList.add("poster");
      if (movie.Poster === "N/A") {
       img.src = "img/cap.png"
      } else { 
        img.src = movie.Poster;
      }
       img.onerror = () => {
       img.src = "img/cap.png"
      };
      posterDiv.append(img);
        
      let title = document.createElement("h2");
      title.textContent = movie.Title;
      title.classList.add("title");
      article.append(title);

      let year = document.createElement("p");
      year.textContent = movie.Year;
      year.classList.add("year");
      article.append(year);

      movieContainer.append(article);
      
    }          

function createNavigation(currentPage, totalPages) {
  let paginationDiv = document.getElementById("pagination"); 
  paginationDiv.innerHTML = "";

  let maxPages = 2;

  let start = Math.max(1, currentPage - maxPages);
  let end = Math.min(totalPages, currentPage + maxPages);

  if (start > 1) {
    let firstBtn = document.createElement("button");
    firstBtn.textContent = "<<";
    firstBtn.classList.add("pagination");
    firstBtn.addEventListener("click", () => loadMovies(1, currentQuery));
    paginationDiv.append(firstBtn);
  }

  for (let i = start; i <= end; i++){ 
    let btn = document.createElement("button");
    btn.textContent = i;
    btn.classList.add("pagination");
    if (i === currentPage) {
      btn.disabled = true;
      btn.classList.add("active");
    }

    btn.addEventListener("click", () => loadMovies(i, currentQuery));
      paginationDiv.append(btn);
  }

  if (end < totalPages) {
    let lastBtn = document.createElement("button");
    lastBtn.textContent = ">>";
    lastBtn.classList.add("pagination");
    lastBtn.addEventListener("click", () => loadMovies(totalPages, currentQuery));
    paginationDiv.append(lastBtn);
  }
}

let closeBtn = document.getElementById("modal-close");
closeBtn.addEventListener("click", closeModal);
let modal = document.getElementById("modal");


async function openModal(imdbID) {
  let modalContent = document.getElementById("modal-data");
  modalContent.innerHTML = '';
  modal.style.display = "flex";

  try {
   let res = await fetch(`https://www.omdbapi.com/?apikey=eefdbc41&i=${imdbID}`);
   let data = await res.json();

   let posterSrc = (data.Poster && data.Poster.trim() !== "N/A") ? data.Poster : 'img/cap.png'; 
   
  modalContent.innerHTML = `
    <h2 class="modal-title">${data.Title}</h2>
    <img class="modal-poster" src="${posterSrc}" onerror="this.src='img/cap.png'"/> 
    <p class="year"><strong>Год:</strong> ${data.Year}</p>
    <p class="genre"><strong>Жанр:</strong> ${data.Genre}</p>
    <p class="plot"><strong>Описание:</strong> ${data.Plot}</p>
    `; 
  } catch (error) {
    modalContent.textContent = "Ошибка при загрузке";
  }
}

function closeModal() {
  modal.style.display = "none";
}

 modal.addEventListener("click", (event) => {
   if (event.target.id === "modal") {
     closeModal();
   }
 });

 document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModal();
  }
 });


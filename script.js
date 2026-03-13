const apiKey = "99c13de0d2bd0e30d5f49ae3b42a6655";
const baseURL = "https://api.themoviedb.org/3";
const resultado = document.getElementById("resultado");

let serieID = null;

window.onload = cargarSerie;

async function cargarSerie(){

try{

let respuesta = await fetch(`${baseURL}/search/tv?api_key=${apiKey}&query=Band of Brothers&language=es-ES`);
let data = await respuesta.json();

let serie = data.results[0];
serieID = serie.id;

resultado.innerHTML = `
<div class="card card-serie">

<h2>${serie.name}</h2>

<img src="https://image.tmdb.org/t/p/w500${serie.poster_path}">

<p><b>Fecha:</b> ${serie.first_air_date}</p>

<p><b>Rating:</b> ${serie.vote_average}</p>

<p>${serie.overview}</p>

</div>
`;

}catch(error){

resultado.textContent="Error cargando serie";

}

}



async function detallesSerie(){

try{

let respuesta = await fetch(`${baseURL}/tv/${serieID}?api_key=${apiKey}&language=es-ES`);
let data = await respuesta.json();

resultado.innerHTML = `
<div class="card card-serie">

<h2>${data.name}</h2>

<img src="https://image.tmdb.org/t/p/w500${data.poster_path}">

<p><b>Temporadas:</b> ${data.number_of_seasons}</p>
<p><b>Episodios:</b> ${data.number_of_episodes}</p>
<p><b>Duración:</b> ${data.episode_run_time[0]} min</p>
<p><b>Géneros:</b> ${data.genres.map(g=>g.name).join(", ")}</p>

<p>${data.overview}</p>

</div>
`;

}catch(error){

resultado.textContent="Error al cargar detalles";

}

}



async function actoresSerie(){

try{

let respuesta = await fetch(`${baseURL}/tv/${serieID}/credits?api_key=${apiKey}&language=es-ES`);
let data = await respuesta.json();

resultado.innerHTML='<div class="grid">';

data.cast.slice(0,8).forEach(actor=>{

resultado.innerHTML+=`

<div class="card">

<h3>${actor.name}</h3>

<img src="https://image.tmdb.org/t/p/w500${actor.profile_path}">

<p>${actor.character}</p>

</div>

`;

});

resultado.innerHTML+='</div>';

}catch(error){

resultado.textContent="Error al obtener actores";

}

}



async function recomendacionesSerie(){

try{

let respuesta = await fetch(`${baseURL}/tv/${serieID}/recommendations?api_key=${apiKey}&language=es-ES`);
let data = await respuesta.json();

resultado.innerHTML='<div class="grid">';

data.results.slice(0,6).forEach(serie=>{

resultado.innerHTML+=`

<div class="card">

<h3>${serie.name}</h3>

<img src="https://image.tmdb.org/t/p/w500${serie.poster_path}">

<p>${serie.overview.substring(0,120)}...</p>

</div>

`;

});

resultado.innerHTML+='</div>';

}catch(error){

resultado.textContent="Error al obtener recomendaciones";

}

}



async function temporadasEpisodios(){

try{

let respuesta = await fetch(`${baseURL}/tv/${serieID}?api_key=${apiKey}&language=es-ES`);
let data = await respuesta.json();

resultado.innerHTML="";

for(let temporada of data.seasons){

if(temporada.season_number===0) continue;

let respTemp = await fetch(`${baseURL}/tv/${serieID}/season/${temporada.season_number}?api_key=${apiKey}&language=es-ES`);
let datosTemp = await respTemp.json();

resultado.innerHTML+=`

<div class="card card-serie">

<h2>${datosTemp.name}</h2>

<img src="https://image.tmdb.org/t/p/w500${datosTemp.poster_path}">

<p>${datosTemp.overview}</p>

</div>
`;

resultado.innerHTML+='<div class="grid">';

datosTemp.episodes.forEach(ep=>{

resultado.innerHTML+=`

<div class="card">

<h3>Episodio ${ep.episode_number}</h3>

<p><b>${ep.name}</b></p>

<p>${ep.overview.substring(0,120)}...</p>

</div>

`;

});

resultado.innerHTML+='</div>';

}

}catch(error){

resultado.textContent="Error obteniendo temporadas";

}

}
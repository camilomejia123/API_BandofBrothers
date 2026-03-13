// ─── CONFIG ──────────────────────────────────────────────────
const apiKey = "99c13de0d2bd0e30d5f49ae3b42a6655";
const baseURL = "https://api.themoviedb.org/3";
const imgBase = "https://image.tmdb.org/t/p/w500";
const imgW300 = "https://image.tmdb.org/t/p/w300";
const resultado = document.getElementById("resultado");

let serieID = null;

// ─── INICIO ────────────────────────────────────────────────────
window.onload = cargarSerie;

// ─── BOTÓN ACTIVO ──────────────────────────────────────────────
function setActiveBtn(btn) {
    document.querySelectorAll("nav button").forEach(b => b.classList.remove("active"));
    if (btn) btn.classList.add("active");
}

// ─── LOADING ───────────────────────────────────────────────────
function showLoading() {
    resultado.innerHTML = `
    <div class="loading">
      <div class="spinner"></div>
      <p>Cargando información…</p>
    </div>
  `;
}

// ─── INFORMACIÓN BÁSICA ───────────────────────────────────────
async function cargarSerie(e) {
    setActiveBtn(e?.target);
    showLoading();
    try {
        const res = await fetch(`${baseURL}/search/tv?api_key=${apiKey}&query=Band of Brothers&language=es-ES`);
        const data = await res.json();
        const serie = data.results[0];
        serieID = serie.id;

        const rating = serie.vote_average.toFixed(1);
        resultado.innerHTML = `
      <div class="card-serie">
        <img src="${imgBase}${serie.poster_path}" alt="${serie.name}">
        <div class="card-serie-info">
          <div class="rating">⭐ ${rating} <span>/ 10 en TMDB</span></div>
          <h2>${serie.name}</h2>
          <div class="meta-tags">
            <span class="tag tag-blue">📅 ${serie.first_air_date}</span>
            <span class="tag tag-gold">⭐ ${rating}</span>
          </div>
          <p>${serie.overview || "Sin descripción disponible."}</p>
        </div>
      </div>
    `;
    } catch {
        resultado.innerHTML = `<p style="color:#f87171;text-align:center">Error cargando la serie.</p>`;
    }
}

// ─── DETALLES ─────────────────────────────────────────────────
async function detallesSerie(e) {
    setActiveBtn(e?.target);
    showLoading();
    try {
        const res = await fetch(`${baseURL}/tv/${serieID}?api_key=${apiKey}&language=es-ES`);
        const data = await res.json();
        const rating = data.vote_average.toFixed(1);
        const genres = data.genres.map(g => `<span class="tag tag-purple">${g.name}</span>`).join("");

        resultado.innerHTML = `
      <div class="card-serie">
        <img src="${imgBase}${data.poster_path}" alt="${data.name}">
        <div class="card-serie-info">
          <div class="rating">⭐ ${rating} <span>/ 10 en TMDB</span></div>
          <h2>${data.name}</h2>
          <div class="meta-tags">
            <span class="tag tag-blue">📺 ${data.number_of_seasons} temporada${data.number_of_seasons > 1 ? 's' : ''}</span>
            <span class="tag tag-cyan">🎬 ${data.number_of_episodes} episodios</span>
            <span class="tag tag-gold">⏱ ${data.episode_run_time[0] || '?'} min</span>
            ${genres}
          </div>
          <p>${data.overview || "Sin descripción disponible."}</p>
        </div>
      </div>
    `;
    } catch {
        resultado.innerHTML = `<p style="color:#f87171;text-align:center">Error al cargar detalles.</p>`;
    }
}

// ─── ACTORES ──────────────────────────────────────────────────
async function actoresSerie(e) {
    setActiveBtn(e?.target);
    showLoading();
    try {
        // Créditos de la serie
        const resCred = await fetch(`${baseURL}/tv/${serieID}/credits?api_key=${apiKey}&language=es-ES`);
        const cred = await resCred.json();
        const cast = cred.cast.slice(0, 12);

        // Buscar créditos de cada temporada para saber en qué episodios aparece
        const resTV = await fetch(`${baseURL}/tv/${serieID}?api_key=${apiKey}&language=es-ES`);
        const tv = await resTV.json();
        const seasons = tv.seasons.filter(s => s.season_number > 0);

        // Mapa: person_id → [{ep_number, ep_name}]
        const actorEpisodes = {};
        cast.forEach(a => actorEpisodes[a.id] = []);

        for (const season of seasons) {
            const resSeason = await fetch(`${baseURL}/tv/${serieID}/season/${season.season_number}?api_key=${apiKey}&language=es-ES`);
            const seasonData = await resSeason.json();
            for (const ep of seasonData.episodes) {
                const resCast = await fetch(`${baseURL}/tv/${serieID}/season/${season.season_number}/episode/${ep.episode_number}/credits?api_key=${apiKey}`);
                const epCred = await resCast.json();
                const epCastIds = new Set((epCred.cast || []).map(c => c.id));
                cast.forEach(a => {
                    if (epCastIds.has(a.id)) {
                        actorEpisodes[a.id].push({ num: ep.episode_number, name: ep.name });
                    }
                });
            }
        }

        resultado.innerHTML = `
      <div class="section-title">🎭 Elenco Principal</div>
      <div class="grid">
        ${cast.map(actor => {
            const eps = actorEpisodes[actor.id] || [];
            const epsHtml = eps.length
                ? eps.slice(0, 8).map(ep => `<span class="ep-pill">Ep ${ep.num}</span>`).join("")
                : `<span style="color:var(--text-muted);font-size:12px">No registrado</span>`;

            const photo = actor.profile_path
                ? `<img src="${imgBase}${actor.profile_path}" alt="${actor.name}">`
                : `<div class="no-photo">🎬<br><span style="font-size:13px;margin-top:6px">${actor.name[0]}</span></div>`;

            return `
            <div class="actor-card" onclick="verDetalleActor(${actor.id}, '${actor.name.replace(/'/g, "\\'")}', '${(actor.character || '').replace(/'/g, "\\'")}', '${actor.profile_path || ''}', ${JSON.stringify(actorEpisodes[actor.id])})">
              <div class="actor-img-wrap">${photo}</div>
              <div class="actor-body">
                <h3>${actor.name}</h3>
                <p class="actor-character">▶ ${actor.character || 'Personaje desconocido'}</p>
                <div class="actor-meta">
                  <span class="popularity-badge">⭐ Pop. ${Math.round(actor.popularity)}</span>
                  <span style="font-size:12px;color:var(--text-muted)">${eps.length} ep${eps.length !== 1 ? 's' : ''}.</span>
                </div>
                <p class="actor-episodes-label">Aparece en</p>
                <div class="episodes-pills">${epsHtml}</div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
    } catch (err) {
        resultado.innerHTML = `<p style="color:#f87171;text-align:center">Error al obtener actores.</p>`;
        console.error(err);
    }
}

// ─── MODAL ACTOR ──────────────────────────────────────────────
window.verDetalleActor = function (id, nombre, personaje, foto, episodios) {
    const photoHtml = foto
        ? `<img src="${imgBase}${foto}" alt="${nombre}">`
        : `<div style="width:100px;height:120px;background:#1e293b;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:36px">🎬</div>`;

    const epsHtml = episodios && episodios.length
        ? episodios.map(ep => `
        <div class="modal-ep-item">
          <div class="modal-ep-num">${ep.num}</div>
          <div>
            <div class="modal-ep-name">${ep.name}</div>
          </div>
        </div>
      `).join("")
        : `<p style="color:var(--text-muted);font-size:14px">No se encontraron episodios registrados.</p>`;

    const modal = document.createElement("div");
    modal.className = "modal-overlay";
    modal.id = "actorModal";
    modal.innerHTML = `
    <div class="modal-box">
      <div class="modal-header">
        ${photoHtml}
        <div class="modal-header-info">
          <h2>${nombre}</h2>
          <p class="role">▶ ${personaje || 'Sin especificar'}</p>
          <span class="tag tag-blue">Elenco principal</span>
        </div>
      </div>
      <div class="modal-body">
        <h4>📺 Episodios en los que aparece</h4>
        <div class="modal-ep-list">${epsHtml}</div>
      </div>
      <button class="modal-close" onclick="document.getElementById('actorModal').remove()">Cerrar</button>
    </div>
  `;
    modal.addEventListener("click", evt => { if (evt.target === modal) modal.remove(); });
    document.body.appendChild(modal);
};

// ─── TEMPORADAS Y EPISODIOS ───────────────────────────────────
async function temporadasEpisodios(e) {
    setActiveBtn(e?.target);
    showLoading();
    try {
        const resTV = await fetch(`${baseURL}/tv/${serieID}?api_key=${apiKey}&language=es-ES`);
        const tv = await resTV.json();
        const seasons = tv.seasons.filter(s => s.season_number > 0);

        resultado.innerHTML = `<div class="section-title">📺 Temporadas y Episodios</div>`;

        for (const temporada of seasons) {
            const resSn = await fetch(`${baseURL}/tv/${serieID}/season/${temporada.season_number}?api_key=${apiKey}&language=es-ES`);
            const sn = await resSn.json();

            const posterUrl = sn.poster_path
                ? `${imgW300}${sn.poster_path}`
                : null;

            const seasonBlock = document.createElement("div");
            seasonBlock.className = "season-block";
            seasonBlock.innerHTML = `
        <div class="season-header">
          ${posterUrl ? `<img src="${posterUrl}" alt="${sn.name}">` : ''}
          <div class="season-header-info">
            <h2>${sn.name}</h2>
            <p>${sn.overview || 'Sin descripción disponible para esta temporada.'}</p>
          </div>
        </div>
        <div class="grid">
          ${sn.episodes.map(ep => {
                const stillUrl = ep.still_path
                    ? `${imgBase}${ep.still_path}`
                    : null;
                const rating = ep.vote_average ? ep.vote_average.toFixed(1) : null;
                const sinopsis = ep.overview || "Sin sinopsis disponible para este episodio.";

                return `
              <div class="episode-card">
                ${stillUrl
                        ? `<img class="episode-still" src="${stillUrl}" alt="Episodio ${ep.episode_number}">`
                        : `<div class="episode-still-placeholder">📽️</div>`
                    }
                <div class="episode-body">
                  <p class="episode-number">Episodio ${ep.episode_number}${ep.air_date ? ' · ' + ep.air_date : ''}</p>
                  <h3>${ep.name}</h3>
                  <p>${sinopsis}</p>
                  ${rating ? `<div class="ep-rating">⭐ ${rating}</div>` : ''}
                </div>
              </div>
            `;
            }).join("")}
        </div>
      `;
            resultado.appendChild(seasonBlock);
        }
    } catch (err) {
        resultado.innerHTML = `<p style="color:#f87171;text-align:center">Error al obtener temporadas.</p>`;
        console.error(err);
    }
}
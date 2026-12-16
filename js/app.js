(function () {
  var musicas = window.MUSICAS.slice();
  var ordem = window.ORDEM_ESTILOS;

  var buscaEl = document.getElementById("busca");
  var filtrosEl = document.getElementById("filtros");
  var listaEl = document.getElementById("lista");
  var resumoEl = document.getElementById("resumo");
  var vazioEl = document.getElementById("vazio");

  var estiloAtivo = "todos";

  function semAcento(texto) {
    return (texto || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function comparar(a, b) {
    return a.localeCompare(b, "pt-BR", { sensitivity: "base" });
  }

  musicas.sort(function (a, b) {
    var estilo = ordem.indexOf(a.estilo) - ordem.indexOf(b.estilo);
    if (estilo !== 0) return estilo;
    var artista = comparar(a.artista, b.artista);
    if (artista !== 0) return artista;
    return comparar(a.titulo, b.titulo);
  });

  function textoBusca(musica) {
    return semAcento(
      [musica.titulo, musica.artista, musica.estilo, musica.nota, musica.comoNoArquivo].join(" ")
    );
  }

  function passaFiltro(musica, termo) {
    if (estiloAtivo !== "todos" && semAcento(musica.estilo) !== semAcento(estiloAtivo)) {
      return false;
    }
    if (!termo) return true;
    return textoBusca(musica).indexOf(termo) !== -1;
  }
/*
  function linkLetras(musica) {
    return "https://www.letras.mus.br/?q=" + encodeURIComponent(musica.artista + " " + musica.titulo);
  }
*/
  function linkLetras(musica) {
    console.log(musica.link);
    return "letras/" + musica.link + ".html";
  }

  function linkCifra(musica) {
    return "https://www.cifraclub.com.br/?q=" + encodeURIComponent(musica.artista + " " + musica.titulo);
  }

  function criarFiltros() {
    var estilos = ["todos"].concat(ordem);
    filtrosEl.innerHTML = "";
    estilos.forEach(function (estilo) {
      var botao = document.createElement("button");
      botao.type = "button";
      botao.className = "chip" + (estilo === estiloAtivo ? " ativo" : "");
      botao.textContent = estilo === "todos" ? "Todos" : estilo;
      botao.setAttribute("aria-pressed", estilo === estiloAtivo ? "true" : "false");
      botao.addEventListener("click", function () {
        estiloAtivo = estilo;
        criarFiltros();
        render();
      });
      filtrosEl.appendChild(botao);
    });
  }

  function render() {
    var termo = semAcento(buscaEl.value.trim());
    var visiveis = musicas.filter(function (musica) {
      return passaFiltro(musica, termo);
    });

    listaEl.innerHTML = "";
    resumoEl.textContent = visiveis.length + (visiveis.length === 1 ? " música" : " músicas");
    vazioEl.hidden = visiveis.length !== 0;

    var estiloAtual = "";
    var artistaAtual = "";
    var secao = null;
    var blocoArtista = null;
    var ul = null;

    visiveis.forEach(function (musica) {
      if (musica.estilo !== estiloAtual) {
        estiloAtual = musica.estilo;
        artistaAtual = "";
        secao = document.createElement("section");
        secao.className = "estilo";
        var titulo = document.createElement("h2");
        var quantidade = visiveis.filter(function (item) {
          return item.estilo === estiloAtual;
        }).length;
        titulo.textContent = estiloAtual;
        var contagem = document.createElement("span");
        contagem.textContent = String(quantidade);
        titulo.appendChild(contagem);
        // 
        // secao.appendChild(titulo);
        listaEl.appendChild(secao);
      }

      if (musica.artista !== artistaAtual) {
        artistaAtual = musica.artista;
        blocoArtista = document.createElement("div");
        blocoArtista.className = "artista";
        var nome = document.createElement("h3");
        nome.textContent = musica.artista;
        // 
        // blocoArtista.appendChild(nome);
        ul = document.createElement("ul");
        blocoArtista.appendChild(ul);
        secao.appendChild(blocoArtista);
      }

      var item = document.createElement("li");
      var principal = document.createElement("a");
      principal.className = "titulo";
      principal.href = linkLetras(musica);
      principal.target = "_blank";
      principal.rel = "noopener noreferrer";
      principal.textContent = musica.titulo;
      principal.title = "Abrir a letra de " + musica.titulo + " no Letras";

      var acoes = document.createElement("span");
      acoes.className = "acoes";

      if (musica.nota) {
        var nota = document.createElement("span");
        nota.className = "nota";
        nota.textContent = musica.nota;
        acoes.appendChild(nota);
      }

      if (musica.inferido) {
        var marca = document.createElement("span");
        marca.className = "inferido";
        marca.textContent = "artista pelo título";
        marca.title = "O arquivo não trazia o artista. O nome foi identificado pela música.";
        acoes.appendChild(marca);
      }

      /// Cifra 
      var cifra = document.createElement("a");
      cifra.className = "artista-titulo";
      // cifra.href = linkCifra(musica);
      //cifra.target = "_blank";
      // cifra.rel = "noopener noreferrer";
      cifra.textContent = musica.artista;
      // cifra.title = "Abrir a cifra no Cifra Club";
      acoes.appendChild(cifra);

      item.appendChild(principal);
      item.appendChild(acoes);
      ul.appendChild(item);
    });
  }

  buscaEl.addEventListener("input", render);
  criarFiltros();
  render();
})();

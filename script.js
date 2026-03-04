function mostrarMas(boton) {
  // Buscamos el párrafo con clase "extra" que está después del botón
  var extra = boton.nextElementSibling;

  // Si está oculto, lo mostramos
  if (extra.style.display === "block") {
    extra.style.display = "none";
    boton.textContent = "Ver más";
  } else {
    extra.style.display = "block";
    boton.textContent = "Ver menos";
  }
}

import { SidebarTypes } from "./sidebarData.js";

const sidebarWrapper = document.querySelector(".sidebarWrapper");
const mapWrapper = document.querySelector(".mapWrapper");
let activeTypeTitle = SidebarTypes[0].title;

let map;
let markers = {};

function initMap() {
  map = L.map(mapWrapper, {
    preferCanvas: true,
    minZoom: 5,
    maxZoom: 16,
  }).setView([32.7157, -117.1611], 12);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors",
    maxZoom: 19,
  }).addTo(map);

  addMarkersForType(0);
}

function createCustomIcon(item) {
  const isZoo = item.text === "San Diego Zoo";
  return L.divIcon({
    className: "custom-marker",
    html: `
      <div class='${isZoo ? "markerZoo" : "marker"}'
      ">
        <img src="${
          isZoo ? "/img/PinZoo.png" : "/img/Pin.png"
        }" style="width: 100%; height: 100%;" />
      </div>
    `,
    iconSize: [60, 60],
    iconAnchor: [30, 60],
  });
}

function addMarkersForType(typeIndex) {
  Object.values(markers).forEach((m) => map.removeLayer(m));
  markers = {};

  const type = SidebarTypes[typeIndex];
  activeTypeTitle = type.title;

  type.subtitles.forEach((item) => {
    if (item.coordinates) {
      addMarker(item);
    }
  });
}

function addMarker(item) {
  const marker = L.marker([item.coordinates.lat, item.coordinates.lng], {
    icon: createCustomIcon(item),
  }).addTo(map);

  const link = item.googleLink
    ? item.googleLink
    : `https://www.google.com/maps/search/?api=1&query=${
        item.coordinates.lat
      },${item.coordinates.lng} (${encodeURIComponent(item.text)})`;

  const popupContent = `
    <div class='popupWrapper'>
      <h3 class="popupText">${item.text} 
        <img class='close-btn' src='/img/Cross.png' style="width: 20px; height: 20px;" /> 
      </h3>
      <a class="popupInfo" href="${link}" target="_blank">
        ${item.info}
      </a>
    </div>
  `;

  marker.bindPopup(popupContent);

  marker.on("click", () => {
    let lat = item.coordinates.lat;
    let lng = item.coordinates.lng;

    if (window.innerWidth < 768) {
      lat -= 0.007;
    }

    const zoomLevel = activeTypeTitle === "Food & Dining" ? 19 : 16;

    map.flyTo([lat, lng], zoomLevel, {
      duration: 1.2,
    });

    marker.openPopup();

    document.querySelectorAll(".sidebarSubtitle a").forEach((a) => {
      a.classList.remove("active-place");
    });
    const sidebarLink = [
      ...document.querySelectorAll(".sidebarSubtitle a"),
    ].find((a) => a.textContent === item.text);
    if (sidebarLink) sidebarLink.classList.add("active-place");
  });

  marker.on("popupopen", (e) => {
    const btn = e.popup._contentNode.querySelector(".close-btn");
    btn.addEventListener("click", () => e.popup.remove());
  });

  item.marker = marker;
  markers[item.text] = marker;
}

function flyToPlace(item) {
  if (!item.coordinates) {
    return;
  }

  if (!item.marker) return;

  let lat = item.coordinates.lat;

  if (window.innerWidth < 768) {
    lat -= 0.007;
  }

  const zoomLevel = activeTypeTitle === "Food & Dining" ? 19 : 16;

  map.flyTo([item.coordinates.lat, item.coordinates.lng], zoomLevel, {
    duration: 1.5,
  });

  setTimeout(() => {
    item.marker.openPopup();
  }, 1500);
}

SidebarTypes.forEach((type, index) => {
  const typeBlock = document.createElement("div");
  typeBlock.classList.add("sidebarType");

  const title = document.createElement("div");
  title.classList.add("sidebarTitle");

  const titleText = document.createElement("span");
  titleText.textContent = type.title;

  const icon = document.createElement("img");
  icon.classList.add("toggleIcon");

  const subtitleWrapper = document.createElement("div");
  subtitleWrapper.classList.add("sidebarSubtitle");

  type.subtitles.forEach((item) => {
    const link = document.createElement("a");
    link.textContent = item.text;
    link.href = "#";

    link.addEventListener("click", (e) => {
      e.preventDefault();
      flyToPlace(item);

      document.querySelectorAll(".sidebarSubtitle a").forEach((a) => {
        a.classList.remove("active-place");
      });
      link.classList.add("active-place");
    });

    subtitleWrapper.appendChild(link);
  });

  title.addEventListener("click", () => {
    const allBlocks = document.querySelectorAll(".sidebarType");

    allBlocks.forEach((block, i) => {
      const subtitle = block.querySelector(".sidebarSubtitle");
      const img = block.querySelector(".toggleIcon");

      if (i === index) {
        const isOpen = block.classList.contains("active");

        block.classList.toggle("active", !isOpen);
        subtitle.style.maxHeight = !isOpen
          ? subtitle.scrollHeight + 16 + "px"
          : "0px";
        subtitle.style.marginTop = !isOpen ? "16px" : "0";

        img.src = !isOpen ? "img/Minus.png" : "img/Plus.png";

        if (!isOpen) {
          addMarkersForType(i);
        } else {
          Object.values(markers).forEach((m) => map.removeLayer(m));
          markers = {};
        }
      } else {
        block.classList.remove("active");
        subtitle.style.maxHeight = "0px";
        img.src = "img/Plus.png";
        subtitle.style.marginTop = "0px";
      }
    });
  });

  title.appendChild(titleText);
  title.appendChild(icon);
  typeBlock.appendChild(title);
  typeBlock.appendChild(subtitleWrapper);
  sidebarWrapper.appendChild(typeBlock);

  if (index === 0) {
    typeBlock.classList.add("active");
    subtitleWrapper.style.maxHeight = subtitleWrapper.scrollHeight + 16 + "px";
    icon.src = "img/Minus.png";
    subtitleWrapper.style.marginTop = "16px";
  } else {
    icon.src = "img/Plus.png";
    subtitleWrapper.style.marginTop = "0px";
  }
});

const leafletCSS = document.createElement("link");
leafletCSS.rel = "stylesheet";
leafletCSS.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
document.head.appendChild(leafletCSS);

const leafletJS = document.createElement("script");
leafletJS.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
leafletJS.onload = initMap;
document.head.appendChild(leafletJS);

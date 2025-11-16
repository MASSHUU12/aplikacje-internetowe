document.addEventListener("DOMContentLoaded", () => {
  const weatherButton = document.getElementById("weather-button");
  const cityInput = document.getElementById("city-input");
  const currentContainer = document.getElementById("current-weather");
  const forecastContainer = document.getElementById("forecast-weather");

  const apiKey = "7ded80d91f2b280ec979100cc8bbba94";

  class ForecastTable {
    constructor(container, forecastData) {
      this.container = container;
      this.forecastData = forecastData;
    }

    render() {
      this.container.innerHTML = "";

      const table = document.createElement("table");
      table.classList.add("forecast-table");

      const thead = document.createElement("thead");
      const headerRow = document.createElement("tr");
      const headers = ["Dzień", "Data", "Ikona", "Temperatura", "Warunki"];

      headers.forEach((headerText) => {
        const th = document.createElement("th");
        th.textContent = headerText;
        headerRow.appendChild(th);
      });
      thead.appendChild(headerRow);
      table.appendChild(thead);

      const tbody = document.createElement("tbody");
      this.forecastData.forEach((item) => {
        const row = document.createElement("tr");

        const date = new Date(item.dt * 1000);

        const dayOfWeek = date.toLocaleDateString("pl-PL", { weekday: "long" });
        const fullDate = date.toLocaleDateString("pl-PL");
        const iconUrl = `https://openweathermap.org/img/wn/${item.weather[0].icon}.png`;
        const temp = `${item.main.temp.toFixed(1)}°C`;
        const description = item.weather[0].description;

        row.innerHTML = `
                    <td>${dayOfWeek}</td>
                    <td>${fullDate}</td>
                    <td><img src="${iconUrl}" alt="${description}"></td>
                    <td>${temp}</td>
                    <td>${description}</td>
                `;

        tbody.appendChild(row);
      });
      table.appendChild(tbody);

      this.container.appendChild(table);
    }
  }

  weatherButton.addEventListener("click", () => {
    const city = cityInput.value;
    if (city) {
      currentContainer.innerHTML = "";
      forecastContainer.innerHTML = "";
      getCurrentWeather(city);
      getForecast(city);
    } else {
      alert("Proszę wpisać nazwę miejscowości.");
    }
  });

  function getCurrentWeather(city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric&lang=pl`;
    const xhr = new XMLHttpRequest();
    xhr.open("GET", url, true);
    xhr.onload = function () {
      if (this.status === 200) {
        const response = JSON.parse(this.responseText);
        console.log("Odpowiedź z Current Weather API (XHR):", response);
        displayCurrentWeather(response);
      } else {
        console.error("Błąd pobierania bieżącej pogody:", this.statusText);
        currentContainer.innerHTML = `<p>Nie udało się pobrać bieżącej pogody. Sprawdź nazwę miasta.</p>`;
      }
    };
    xhr.onerror = function () {
      console.error("Błąd sieciowy przy pobieraniu bieżącej pogody.");
      currentContainer.innerHTML = `<p>Błąd sieci. Sprawdź połączenie z internetem.</p>`;
    };
    xhr.send();
  }

  function getForecast(city) {
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric&lang=pl`;
    fetch(url)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Błąd HTTP! Status: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        console.log("Odpowiedź z 5-day Forecast API (Fetch):", data);

        const dailyForecasts = data.list.filter((item) =>
          item.dt_txt.includes("12:00:00"),
        );

        const forecastTable = new ForecastTable(
          forecastContainer,
          dailyForecasts,
        );
        forecastTable.render();
      })
      .catch((error) => {
        console.error("Błąd pobierania prognozy pogody:", error);
        forecastContainer.innerHTML = `<p>Nie udało się pobrać prognozy pogody.</p>`;
      });
  }

  function displayCurrentWeather(data) {
    const iconUrl = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
    const weatherHTML = `
            <h2>Pogoda dla: ${data.name}</h2>
            <p><img src="${iconUrl}" alt="Ikona pogody" style="vertical-align: middle;"> ${data.main.temp.toFixed(1)}°C</p>
            <p>Odczuwalna: ${data.main.feels_like.toFixed(1)}°C</p>
            <p>Warunki: ${data.weather[0].description}</p>
            <p>Wiatr: ${data.wind.speed} m/s</p>
            <p>Ciśnienie: ${data.main.pressure} hPa</p>
        `;
    currentContainer.innerHTML = weatherHTML;
  }
});

document.addEventListener("DOMContentLoaded", () => {
  const weatherButton = document.getElementById("weather-button");
  const cityInput = document.getElementById("city-input");
  const currentContainer = document.getElementById("current-weather");
  const forecastContainer = document.getElementById("forecast-weather");

  const apiKey = "7ded80d91f2b280ec979100cc8bbba94";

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
        displayForecast(data);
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
            <p><img src="${iconUrl}" alt="Ikona pogody"> ${data.main.temp.toFixed(1)}°C</p>
            <p>Odczuwalna: ${data.main.feels_like.toFixed(1)}°C</p>
            <p>Warunki: ${data.weather[0].description}</p>
            <p>Wiatr: ${data.wind.speed} m/s</p>
            <p>Ciśnienie: ${data.main.pressure} hPa</p>
        `;
    currentContainer.innerHTML = weatherHTML;
  }

  function displayForecast(data) {
    const dailyForecasts = data.list.filter((item) =>
      item.dt_txt.includes("12:00:00"),
    );

    dailyForecasts.forEach((forecast) => {
      const date = new Date(forecast.dt * 1000);
      const dayOfWeek = date.toLocaleDateString("pl-PL", { weekday: "long" });
      const iconUrl = `https://openweathermap.org/img/wn/${forecast.weather[0].icon}.png`;

      const forecastCard = `
                <div class="forecast-card">
                    <h3>${dayOfWeek}</h3>
                    <p>${date.toLocaleDateString("pl-PL")}</p>
                    <img src="${iconUrl}" alt="Ikona pogody">
                    <p>${forecast.main.temp.toFixed(1)}°C</p>
                    <p>${forecast.weather[0].description}</p>
                </div>
            `;
      forecastContainer.innerHTML += forecastCard;
    });
  }
});

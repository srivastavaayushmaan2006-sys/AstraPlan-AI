import random


class WeatherService:
    """
    Simulates launch weather conditions.
    Later this will use a real weather API.
    """

    CONDITIONS = [
        "Clear",
        "Cloudy",
        "Rain",
        "Windy",
    ]

    def get_weather(self):

        weather = random.choice(self.CONDITIONS)

        launch_allowed = weather in [
            "Clear",
            "Cloudy",
        ]

        return {
            "weather": weather,
            "launch_allowed": launch_allowed,
        }
(function () {
    "use strict";

    const FALLBACK_TIME = 20;
    const REFRESH_TIME = 60000;

    let requestVersion = 0;
    let previousCity = null;

    function displayTime(minutes) {
        const element = document.querySelector(
            ".foodnati-time-value"
        );

        if (!element) return;

        element.textContent = Math.round(minutes);
    }

    function parseDeliveryTime(value) {

        const numbers = String(value ?? "")
            .match(/\d+(\.\d+)?/g);

        if (!numbers) return null;

        const times = numbers.map(Number);

        return times.reduce((a, b) => a + b, 0)
            / times.length;
    }

    async function updateDeliveryTime() {

        const version = ++requestVersion;

        const db =
            window.supabaseClient ||
            window.mithaiSupabase;

        if (!db) {
            displayTime(FALLBACK_TIME);
            return;
        }

        const village = (
            document.body.dataset.village ||
            document.querySelector(
                ".foodnati-location-name span"
            )?.textContent ||
            "Tanuku"
        ).trim().toLowerCase();

        if (previousCity !== village) {
            displayTime(FALLBACK_TIME);
            previousCity = village;
        }

        try {

            // GET SELECTED CITY ID

            const { data: cities, error: cityError } =
                await db
                    .from("citiemap")
                    .select("id, village_name")
                    .ilike("village_name", village)
                    .limit(1);

            if (version !== requestVersion) return;

            if (cityError) throw cityError;

            const cityId = cities?.[0]?.id;

            if (!cityId) {
                displayTime(FALLBACK_TIME);
                return;
            }

            // GET RESTAURANT DELIVERY TIMES

            const { data: restaurants, error } =
                await db
                    .from("patnersfoodnati")
                    .select(
                        "restaurant_id, delivery_time, store_status"
                    )
                    .eq("city_id", cityId);

            if (version !== requestVersion) return;

            if (error) throw error;

            const times = (restaurants || [])

                .filter(restaurant =>
                    String(restaurant.store_status)
                        .trim()
                        .toLowerCase() === "open"
                )

                .map(restaurant =>
                    parseDeliveryTime(
                        restaurant.delivery_time
                    )
                )

                .filter(time =>
                    Number.isFinite(time) && time > 0
                );

            if (!times.length) {
                displayTime(FALLBACK_TIME);
                return;
            }

            // CALCULATE AVERAGE

            const average = times.reduce(
                (total, time) => total + time, 0
            ) / times.length;

            displayTime(average);

        } catch (error) {

            console.error(
                "Foodnati delivery time:",
                error
            );

            if (version === requestVersion) {
                displayTime(FALLBACK_TIME);
            }
        }
    }

    function init() {

        displayTime(FALLBACK_TIME);

        updateDeliveryTime();

        // LOCATION CHANGE

        new MutationObserver(() => {
            updateDeliveryTime();
        }).observe(document.body, {
            attributes: true,
            attributeFilter: [
                "data-village",
                "data-city-id"
            ]
        });

        const locationName = document.querySelector(
            ".foodnati-location-name"
        );

        if (locationName) {

            new MutationObserver(() => {
                updateDeliveryTime();
            }).observe(locationName, {
                childList: true,
                subtree: true,
                characterData: true
            });
        }

        document.addEventListener(
            "foodnati:locationchange",
            updateDeliveryTime
        );

        // AUTOMATIC REFRESH

        setInterval(
            updateDeliveryTime,
            REFRESH_TIME
        );
    }

    window.updateFoodnatiDeliveryTime =
        updateDeliveryTime;

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            init,
            { once: true }
        );

    } else {
        init();
    }

})();

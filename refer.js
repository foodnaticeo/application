package com.foodnati.foodnati
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.Manifest
import android.content.Intent
import android.net.Uri
import android.provider.Settings
import android.annotation.SuppressLint
import android.content.pm.PackageManager
import android.graphics.Color
import android.graphics.drawable.ColorDrawable
import android.location.Address
import android.location.Geocoder
import android.location.Location
import android.location.LocationManager
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.graphics.Bitmap
import android.graphics.Canvas
import android.widget.ImageView
import android.os.Looper
import android.webkit.JavascriptInterface
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.webkit.WebViewClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import java.io.ByteArrayInputStream
import android.widget.FrameLayout
import android.view.View
import android.view.ViewGroup
import android.view.HapticFeedbackConstants
import androidx.activity.ComponentActivity
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import org.json.JSONArray
import org.json.JSONObject
import java.util.concurrent.Executors

class MainActivity : ComponentActivity() {

    private val pink = Color.rgb(255, 20, 147)
    private val uiPink = "#E82B65"

    // Same URL as the supplied iOS code.
    private val websiteURL =
        "https://app.foodnati.com/"

    private lateinit var root: FrameLayout
    private lateinit var website: WebView
    private lateinit var overlay: WebView
    private lateinit var splashView: WebView
    private val handler = Handler(Looper.getMainLooper())
    private val worker = Executors.newSingleThreadExecutor()
    private var overlaySnapshot: ImageView? = null
    private var screen = "splash"
    private var locationOpenedFromWebsite = false
    private var splashFinished = false
    private var websiteReady = false
    private var waitingToShowWebsite = false
    private var gpsRequestVersion = 0
    private var waitingForLocationSettings = false
    private var currentLocationRequested = false

    private val locationSettingsLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) {
        if (waitingForLocationSettings) {
            waitingForLocationSettings = false
            // Return from Foodnati app settings OR device location settings.
            if ((screen == "search" || screen == "map") && currentLocationRequested &&
                hasLocationPermission() && isDeviceLocationEnabled()
            ) {
                beginLocation()
            }
        }
    }

    private fun isDeviceLocationEnabled(): Boolean {
        val manager = getSystemService(LOCATION_SERVICE) as LocationManager
        return runCatching {
            manager.isProviderEnabled(LocationManager.GPS_PROVIDER) ||
                    manager.isProviderEnabled(LocationManager.NETWORK_PROVIDER)
        }.getOrDefault(false)
    }

    private fun openFoodnatiAppSettings() {
        waitingForLocationSettings = true
        val intent = Intent(
            Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
            Uri.parse("package:$packageName")
        )
        try {
            locationSettingsLauncher.launch(intent)
        } catch (_: Exception) {
            waitingForLocationSettings = false
            startActivity(Intent(Settings.ACTION_SETTINGS))
        }
    }

    private fun openDeviceLocationSettings() {
        waitingForLocationSettings = true
        try {
            locationSettingsLauncher.launch(Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS))
        } catch (_: Exception) {
            waitingForLocationSettings = false
            startActivity(Intent(Settings.ACTION_SETTINGS))
        }
    }

    private fun resumeCurrentLocationFlow() {
        if (screen != "search" && screen != "map") return
        when {
            !hasLocationPermission() -> openFoodnatiAppSettings()
            !isDeviceLocationEnabled() -> openDeviceLocationSettings()
            else -> beginLocation()
        }
    }

    private fun useCurrentLocation() {
        currentLocationRequested = true
        resumeCurrentLocationFlow()
    }

    private var selectedLat = 0.0
    private var selectedLon = 0.0
    private var selectedAddress = ""
    private var mapAddressVersion = 0
    private var selectedLocation: JSONObject? = null

    private val savedKey = "foodnati_saved_addresses_v1"

    private val locationPermission =
        registerForActivityResult(
            ActivityResultContracts.RequestMultiplePermissions()
        ) { result ->
            val granted = result.values.any { it }
            if (granted) {
                if (currentLocationRequested && !isDeviceLocationEnabled()) {
                    openDeviceLocationSettings()
                } else {
                    requestGPS()
                }
            } else {
                openSearch()
            }
        }

    // CEZOO-style edge-to-edge: website draws behind the transparent status bar.
    // Status icons remain visible; only the bottom navigation bar is hidden.
    private fun fullscreen() {
        WindowCompat.setDecorFitsSystemWindows(window, false)

        window.statusBarColor = Color.TRANSPARENT
        window.navigationBarColor = Color.TRANSPARENT
        window.setBackgroundDrawable(ColorDrawable(pink))

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            window.isStatusBarContrastEnforced = false
            window.isNavigationBarContrastEnforced = false
        }

        WindowCompat.getInsetsController(window, window.decorView).apply {
            show(WindowInsetsCompat.Type.statusBars())
            isAppearanceLightStatusBars = false
            hide(WindowInsetsCompat.Type.navigationBars())
            systemBarsBehavior =
                WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Android 13+ Notification Permission
        if (Build.VERSION.SDK_INT >= 33) {
            if (ContextCompat.checkSelfPermission(
                    this,
                    Manifest.permission.POST_NOTIFICATIONS
                ) != PackageManager.PERMISSION_GRANTED
            ) {
                requestPermissions(
                    arrayOf(Manifest.permission.POST_NOTIFICATIONS),
                    1001
                )
            }
        }

        root = FrameLayout(this).apply {
            setBackgroundColor(pink)
        }

        website = createWebView()
        overlay = createWebView()
        // Reveal location screens only after their new HTML is ready.
        // Otherwise the previous butterfly loader flashes for a moment.
        overlay.webViewClient = object : WebViewClient() {

            private fun revealScreen() {
                if (screen == "website") return

                overlay.visibility = View.VISIBLE
                overlay.bringToFront()

                overlaySnapshot?.let {
                    root.removeView(it)
                    overlaySnapshot = null
                }

                // The splash must remain above the loader until its slide finishes.
                if (screen == "splash" || splashView.visibility == View.VISIBLE) {
                    splashView.bringToFront()
                }
            }

            override fun onPageCommitVisible(
                view: WebView?,
                url: String?
            ) {
                revealScreen()
            }

            override fun onPageFinished(
                view: WebView?,
                url: String?
            ) {
                revealScreen()
            }
        }
        splashView = createWebView()
        splashView.setBackgroundColor(pink)
        splashView.addJavascriptInterface(
            AppBridge(), "FoodnatiAndroid"
        )
        website.addJavascriptInterface(
            AppBridge(), "FoodnatiAndroid"
        )

        overlay.addJavascriptInterface(
            AppBridge(), "FoodnatiAndroid"
        )

        // Website haptic helper checks these exact Android bridge names.
        // Reuse the existing bridge, preserving all location methods.
        website.addJavascriptInterface(AppBridge(), "Android")
        website.addJavascriptInterface(AppBridge(), "MithaiAndroid")
        website.addJavascriptInterface(AppBridge(), "AndroidBridge")

        // Route target=_blank social anchors through the existing WebViewClient.
        website.settings.setSupportMultipleWindows(false)
        website.webChromeClient = object : WebChromeClient() {
            override fun onGeolocationPermissionsShowPrompt(
                origin: String?,
                callback: android.webkit.GeolocationPermissions.Callback?
            ) {
                val allowed = hasLocationPermission()
                callback?.invoke(origin, allowed, false)
            }

            override fun onPermissionRequest(
                request: PermissionRequest?
            ) {
                request?.deny()
            }
        }

        website.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                val uri = request?.url ?: return false
                if (uri.scheme.equals("tel", ignoreCase = true)) {
                    openNativeDialPad(uri.schemeSpecificPart.orEmpty())
                    return true
                }
                if (socialPackage(uri) != null) {
                    openNativeSocialLink(uri)
                    return true
                }
                return super.shouldOverrideUrlLoading(view, request)
            }

            @Suppress("DEPRECATION")
            override fun shouldOverrideUrlLoading(view: WebView?, url: String?): Boolean {
                val uri = Uri.parse(url ?: return false)
                if (uri.scheme.equals("tel", ignoreCase = true)) {
                    openNativeDialPad(uri.schemeSpecificPart.orEmpty())
                    return true
                }
                if (socialPackage(uri) != null) {
                    openNativeSocialLink(uri)
                    return true
                }
                return super.shouldOverrideUrlLoading(view, url)
            }

            // Resolve mithai-local://images/file.webp from Android assets/images/.
            override fun shouldInterceptRequest(
                view: WebView?, request: WebResourceRequest?
            ): WebResourceResponse? {
                val uri = request?.url ?: return super.shouldInterceptRequest(view, request)
                if (!uri.scheme.equals("mithai-local", ignoreCase = true)) {
                    return super.shouldInterceptRequest(view, request)
                }
                val folder = uri.host ?: return null
                if (folder != "images" && folder != "videos") return null
                val parts = uri.pathSegments
                if (parts.isEmpty() || parts.any { it == ".." || it == "." }) return null
                val assetPath = folder + "/" + parts.joinToString("/")
                val mime = when (assetPath.substringAfterLast('.', "").lowercase()) {
                    "png" -> "image/png"
                    "jpg", "jpeg" -> "image/jpeg"
                    "webp" -> "image/webp"
                    "gif" -> "image/gif"
                    "svg" -> "image/svg+xml"
                    "avif" -> "image/avif"
                    "mp4" -> "video/mp4"
                    else -> "application/octet-stream"
                }
                return try {
                    WebResourceResponse(mime, null, assets.open(assetPath))
                } catch (e: java.io.IOException) {
                    WebResourceResponse(
                        "text/plain", "UTF-8", 404, "Not Found",
                        mapOf("Access-Control-Allow-Origin" to "*"),
                        ByteArrayInputStream("Asset not found".toByteArray())
                    )
                }
            }

            override fun onPageFinished(
                view: WebView?,
                url: String?
            ) {
                websiteReady = true
                sendLocationToWebsite()
                sendDeviceStatusToWebsite()
                if (waitingToShowWebsite && screen == "loading") {
                    showWebsiteWhenReady()
                }
            }
        }

        root.addView(
            website,
            FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        )

        root.addView(
            overlay,
            FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        )
        root.addView(
            splashView,
            FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        )
        setContentView(root)
        fullscreen()

        // Preload website while splash is visible.
        website.loadUrl(websiteURL)

        showSplash()

        root.post { fullscreen() }
    }

    override fun onResume() {
        super.onResume()
        sendDeviceStatusToWebsite()
    }

    @SuppressLint("HardwareIds")
    private fun sendDeviceStatusToWebsite() {
        if (!::website.isInitialized || !websiteReady) return

        val enabled = androidx.core.app.NotificationManagerCompat
            .from(this).areNotificationsEnabled()

        val status = if (enabled) "on" else "off"

        val deviceId = Settings.Secure.getString(
            contentResolver,
            Settings.Secure.ANDROID_ID
        ).orEmpty()

        val payload = JSONObject().apply {
            put("notification", status)
            put("platform", "android")
            put("device_id", deviceId)
        }

        website.evaluateJavascript(
            """
        (function() {
            if (window.location.origin !== 'https://app.foodnati.com') return;

            const data = $payload;

            window.foodnatiNotificationStatus = data.notification;
            window.foodnatiPlatform = data.platform;

            window.FOODNATI_DEVICE_ID = data.device_id || null;
            window.FOODNATI_DEVICE_PLATFORM = data.platform;

            window.dispatchEvent(
                new CustomEvent('foodnatiDeviceStatus', {
                    detail: data
                })
            );
        })();
        """.trimIndent(),
            null
        )
    }
    @SuppressLint("SetJavaScriptEnabled")
    private fun createWebView(): WebView {
        return WebView(this).apply {
            setBackgroundColor(Color.WHITE)
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.databaseEnabled = true
            settings.setGeolocationEnabled(true)
            isVerticalScrollBarEnabled = false
            isHorizontalScrollBarEnabled = false
            overScrollMode = View.OVER_SCROLL_NEVER
            isHapticFeedbackEnabled = true
            webViewClient = WebViewClient()
        }
    }

    private fun showOverlay(html: String) {

        // Keep the previous screen visible during navigation.
        overlaySnapshot?.let { root.removeView(it) }
        overlaySnapshot = null

        if (overlay.visibility == View.VISIBLE &&
            overlay.width > 0 && overlay.height > 0) {

            val bitmap = Bitmap.createBitmap(
                overlay.width,
                overlay.height,
                Bitmap.Config.ARGB_8888
            )

            overlay.draw(Canvas(bitmap))

            overlaySnapshot = ImageView(this).apply {
                setImageBitmap(bitmap)
                scaleType = ImageView.ScaleType.FIT_XY
            }

            root.addView(
                overlaySnapshot,
                FrameLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT
                )
            )
        }

        overlay.bringToFront()
        overlay.setBackgroundColor(Color.WHITE)

        // Hide new WebView until its content is ready.
        overlay.visibility = View.INVISIBLE

        // Keep the old screen screenshot above the WebView.
        overlaySnapshot?.bringToFront()

        overlay.loadDataWithBaseURL(
            "https://app.foodnati.com/",
            html,
            "text/html",
            "UTF-8",
            null
        )
    }
    private fun showSplash() {
        screen = "splash"

        splashView.visibility = View.VISIBLE
        splashView.translationY = 0f

        // Prepare butterfly loader behind splash
        overlay.setBackgroundColor(Color.WHITE)
        showOverlay(butterflyLoaderHTML())
        splashView.bringToFront()

        // Splash animation on separate WebView
        splashView.loadDataWithBaseURL(
            "https://app.foodnati.com/",
            splashHTML(),
            "text/html",
            "UTF-8",
            null
        )

        handler.postDelayed({
            if (!splashFinished && screen == "splash") {
                finishSplash()
            }
        }, 5000L)
    }
    private fun slideSplashUp() {
        splashView.animate()
            .translationY(-root.height.toFloat())
            .setDuration(650L)
            .setInterpolator(
                android.view.animation.AccelerateDecelerateInterpolator()
            )
            .withEndAction {
                splashView.visibility = View.GONE
                splashView.translationY = 0f
            }
            .start()
    }
    private fun finishSplash() {
        if (splashFinished) return
        splashFinished = true

        screen = "loading"

        // Start GPS without waiting for animation
        beginLocation()

        // Slide pink splash upwards
        slideSplashUp()
    }

    private fun showButterflyLoader() {
        if (screen == "website") return
        screen = "loading"
        overlay.setBackgroundColor(Color.WHITE)
        showOverlay(butterflyLoaderHTML())
    }

    // Keep the loader visible only while the website or initial location is loading.
    // No artificial minimum delay: reveal immediately when both are ready.
    private fun showWebsiteWhenReady() {
        if (screen != "loading" || !websiteReady || selectedLocation == null) return
        waitingToShowWebsite = false
        screen = "website"
        website.visibility = View.VISIBLE
        overlay.visibility = View.GONE
    }

    // Put butterfly.png in app/src/main/assets/images/.
    // Embed the local image directly, because the overlay uses an HTTPS base URL.
    private fun butterflyLoaderHTML(): String {
        val butterflyData = try {
            val bytes = assets.open("images/butterfly.png").use { it.readBytes() }
            "data:image/png;base64," + android.util.Base64.encodeToString(
                bytes, android.util.Base64.NO_WRAP
            )
        } catch (_: Exception) {
            ""
        }

        return """
        <!doctype html><html><head>
        <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
        <style>
          *{box-sizing:border-box}
          html,body{margin:0;width:100%;height:100%;background:#fff;overflow:hidden}
          body{display:flex;align-items:center;justify-content:center;font-family:Arial,sans-serif}
          .loading-content{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:19px}
          .loader{position:relative;width:82px;height:82px;display:flex;align-items:center;justify-content:center}
          .ring{position:absolute;inset:0;border:2.5px solid #f8dce8;border-top-color:#ff1493;border-right-color:#ff1493;border-radius:50%;animation:spin 1s linear infinite}
          .center{width:75px;height:75px;border-radius:50%;display:flex;align-items:center;justify-content:center;overflow:hidden}
          .center img{width:75px;height:75px;object-fit:contain;display:block}
          .caption{color:#16a34a;font-size:14px;font-weight:600;text-align:center}
          @keyframes spin{to{transform:rotate(360deg)}}
          @media(prefers-reduced-motion:reduce){.ring{animation-duration:3s}}
        </style></head><body>
        <div class="loading-content" role="status" aria-label="Loading Foodnati">
          <div class="loader"><div class="ring"></div><div class="center"><img src="$butterflyData" alt=""></div></div>
          <div class="caption">Lowest Item Prices</div>
        </div>
        </body></html>
        """.trimIndent()
    }

    private fun hasLocationPermission(): Boolean {
        return ContextCompat.checkSelfPermission(
            this,
            Manifest.permission.ACCESS_FINE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED ||
                ContextCompat.checkSelfPermission(
                    this,
                    Manifest.permission.ACCESS_COARSE_LOCATION
                ) == PackageManager.PERMISSION_GRANTED
    }

    private fun beginLocation() {
        if (hasLocationPermission()) {
            requestGPS()
        } else {
            locationPermission.launch(
                arrayOf(
                    Manifest.permission.ACCESS_FINE_LOCATION,
                    Manifest.permission.ACCESS_COARSE_LOCATION
                )
            )
        }
    }

    @SuppressLint("MissingPermission")
    private fun requestGPS() {
        if (!hasLocationPermission()) {
            beginLocation()
            return
        }

        val manager =
            getSystemService(LOCATION_SERVICE) as LocationManager

        val gpsEnabled = runCatching {
            manager.isProviderEnabled(LocationManager.GPS_PROVIDER)
        }.getOrDefault(false)

        val networkEnabled = runCatching {
            manager.isProviderEnabled(LocationManager.NETWORK_PROVIDER)
        }.getOrDefault(false)

        if (!gpsEnabled && !networkEnabled) {
            // Don't open settings automatically on the initial splash.
            // Open them only after the user explicitly requests current location.
            if (screen == "search") {
                openDeviceLocationSettings()
            } else {
                openSearch()
            }
            return
        }

        val version = ++gpsRequestVersion

        // Use a reasonably fresh cached fix immediately if available.
        val cached = listOfNotNull(
            runCatching {
                manager.getLastKnownLocation(
                    LocationManager.GPS_PROVIDER
                )
            }.getOrNull(),
            runCatching {
                manager.getLastKnownLocation(
                    LocationManager.NETWORK_PROVIDER
                )
            }.getOrNull()
        ).filter {
            System.currentTimeMillis() - it.time < 120_000L
        }.maxByOrNull { it.time }

        if (cached != null) {
            onGPSFound(cached, version)
            return
        }

        val provider = if (networkEnabled) {
            LocationManager.NETWORK_PROVIDER
        } else {
            LocationManager.GPS_PROVIDER
        }

        if (Build.VERSION.SDK_INT >= 30) {
            manager.getCurrentLocation(
                provider,
                null,
                mainExecutor
            ) { location ->
                if (version != gpsRequestVersion) return@getCurrentLocation
                if (location != null) {
                    onGPSFound(location, version)
                } else {
                    openSearch()
                }
            }
        } else {
            @Suppress("DEPRECATION")
            val listener =
                object : android.location.LocationListener {
                    override fun onLocationChanged(
                        location: Location
                    ) {
                        manager.removeUpdates(this)
                        onGPSFound(location, version)
                    }
                }

            manager.requestLocationUpdates(
                provider, 0L, 0f, listener,
                Looper.getMainLooper()
            )

            handler.postDelayed({
                manager.removeUpdates(listener)
            }, 10_000)
        }

        handler.postDelayed({
            if (version == gpsRequestVersion &&
                screen != "website" &&
                screen != "map" &&
                screen != "form" &&
                screen != "search"
            ) {
                openSearch()
            }
        }, 10_000)
    }

    private fun onGPSFound(
        location: Location,
        version: Int
    ) {
        if (version != gpsRequestVersion) return
        currentLocationRequested = false

        val lat = location.latitude
        val lon = location.longitude

        reverseGeocode(lat, lon) { address ->
            if (version != gpsRequestVersion) return@reverseGeocode

            selectedLat = lat
            selectedLon = lon
            selectedAddress = address

            if (screen == "loading" || screen == "splash") {
                // Initial GPS: go straight to website.
                val data = locationJSON(lat, lon, address)
                completeLocation(data)
            } else if (screen == "search" || screen == "map") {
                if (screen == "map") {
                    selectedLat = lat
                    selectedLon = lon
                    selectedAddress = address

                    overlay.evaluateJavascript(
                        "window.foodnatiMoveToCurrentLocation($lat, $lon);",
                        null
                    )
                } else {
                    openMap(lat, lon, address)
                }
            }
        }
    }

    private fun reverseGeocode(
        lat: Double,
        lon: Double,
        done: (String) -> Unit
    ) {
        worker.execute {
            val text = try {
                @Suppress("DEPRECATION")
                val results = Geocoder(this).getFromLocation(
                    lat, lon, 1
                )
                results?.firstOrNull()?.getAddressLine(0)
                    ?: "Pinned location: $lat, $lon"
            } catch (_: Exception) {
                "Pinned location: $lat, $lon"
            }

            runOnUiThread { done(text) }
        }
    }

    private fun locationJSON(
        lat: Double,
        lon: Double,
        address: String
    ): JSONObject {
        return JSONObject().apply {
            put("latitude", lat)
            put("longitude", lon)
            put("address", address)
            put("city", "")
            put("doorNumber", "")
            put("recipientType", "")
            put("recipientName", "")
            put("mobile", "")
            put("buildingName", "")
            put("roomNumber", "")
            put("street", "")
            put("mapAddress", address)
            put("fullAddress", address)
        }
    }

    private fun completeLocation(data: JSONObject) {
        locationOpenedFromWebsite = false
        gpsRequestVersion++

        selectedLocation = data
        selectedLat = data.optDouble("latitude")
        selectedLon = data.optDouble("longitude")
        selectedAddress = data.optString("address")

        // Website is already loaded after the initial launch. Never re-show
        // the butterfly loader or reload the page when changing an address.
        if (websiteReady) {
            waitingToShowWebsite = false
            screen = "website"
            website.visibility = View.VISIBLE
            overlay.visibility = View.GONE
        } else {
            waitingToShowWebsite = true
            if (screen != "loading" && screen != "splash") showButterflyLoader()
        }

        sendLocationToWebsite()
    }

    private fun sendLocationToWebsite() {
        val data = selectedLocation ?: return
        if (!websiteReady) return

        val json = data.toString()

        website.evaluateJavascript(
            """
            (function() {
                const location = $json;

                window.APP_LOCATION = location;
                window.__MITHAI_PENDING_SWIFT_LOCATION__ = location;

                try {
                    localStorage.setItem(
                        'mithaiUserLat',
                        String(location.latitude)
                    );
                    localStorage.setItem(
                        'mithaiUserLon',
                        String(location.longitude)
                    );
                    localStorage.setItem(
                        'mithaiUserAddress',
                        location.address || ''
                    );
                } catch(e) {}

                if (typeof window.onAppLocationReceived === 'function') {
                    window.onAppLocationReceived(location);
                }

                window.dispatchEvent(
                    new CustomEvent(
                        'foodnatiLocationUpdated',
                        { detail: location }
                    )
                );
            })();
            """.trimIndent(),
            null
        )
    }

    private fun openSearch() {
        gpsRequestVersion++
        screen = "search"
        overlay.setBackgroundColor(Color.WHITE)
        showOverlay(searchHTML())
    }

    private fun searchPlaces(query: String) {
        if (query.isBlank()) return

        worker.execute {
            val results = JSONArray()

            try {
                @Suppress("DEPRECATION")
                val addresses =
                    Geocoder(this).getFromLocationName(
                        query, 8
                    ) ?: emptyList()

                addresses.forEach { place ->
                    results.put(JSONObject().apply {
                        put("title",
                            place.featureName
                                ?: place.locality
                                ?: query
                        )
                        put("subtitle",
                            place.getAddressLine(0) ?: ""
                        )
                        put("latitude", place.latitude)
                        put("longitude", place.longitude)
                    })
                }
            } catch (_: Exception) {}

            runOnUiThread {
                if (screen != "search") return@runOnUiThread

                val payload = JSONObject().apply {
                    put("query", query)
                    put("places", results)
                }

                overlay.evaluateJavascript(
                    "window.receiveResults(${payload});",
                    null
                )
            }
        }
    }

    private fun openMap(
        lat: Double,
        lon: Double,
        address: String
    ) {
        screen = "map"
        mapAddressVersion++
        selectedLat = lat
        selectedLon = lon
        selectedAddress = address
        showOverlay(mapHTML(lat, lon, address))
    }

    private fun openAddressForm() {
        screen = "form"
        showOverlay(formHTML())
    }

    private fun savedAddresses(): JSONArray {
        val raw = getSharedPreferences(
            "foodnati", MODE_PRIVATE
        ).getString(savedKey, "[]") ?: "[]"

        return try {
            JSONArray(raw)
        } catch (_: Exception) {
            JSONArray()
        }
    }

    private fun saveAddress(data: JSONObject) {
        val all = savedAddresses()
        val updated = JSONArray()

        updated.put(data)

        for (i in 0 until all.length()) {
            updated.put(all.getJSONObject(i))
        }

        getSharedPreferences(
            "foodnati", MODE_PRIVATE
        ).edit().putString(
            savedKey, updated.toString()
        ).apply()

        completeLocation(data)
    }

    // Open the native dial pad without placing a call.
    private fun openNativeDialPad(number: String) {
        val mobile = number.trim().filter { it in '0'..'9' || it == '+' }
        if (!mobile.matches(Regex("[+]?[0-9]{1,20}"))) return
        runOnUiThread {
            try {
                startActivity(Intent(Intent.ACTION_DIAL, Uri.fromParts("tel", mobile, null)))
            } catch (_: android.content.ActivityNotFoundException) {
                android.widget.Toast.makeText(this, "Phone dialer unavailable", android.widget.Toast.LENGTH_SHORT).show()
            }
        }
    }

    // Open supported social links outside the Foodnati WebView.
    private fun socialPackage(uri: Uri): String? {
        if (!uri.scheme.equals("https", true) && !uri.scheme.equals("http", true)) return null
        val host = uri.host?.lowercase() ?: return null
        fun matches(domain: String) = host == domain || host.endsWith("." + domain)
        return when {
            matches("instagram.com") -> "com.instagram.android"
            matches("youtube.com") || matches("youtu.be") -> "com.google.android.youtube"
            matches("facebook.com") || matches("fb.watch") -> "com.facebook.katana"
            else -> null
        }
    }

    private fun openNativeSocialLink(uri: Uri) {
        val app = socialPackage(uri) ?: return
        runOnUiThread {
            try {
                startActivity(Intent(Intent.ACTION_VIEW, uri).setPackage(app))
            } catch (_: android.content.ActivityNotFoundException) {
                try {
                    startActivity(Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE))
                } catch (_: android.content.ActivityNotFoundException) {
                    android.widget.Toast.makeText(this, "No app available to open link", android.widget.Toast.LENGTH_SHORT).show()
                }
            }
        }
    }

    inner class AppBridge {
        @JavascriptInterface
        fun requestDeviceStatus() {
            runOnUiThread { sendDeviceStatusToWebsite() }
        }

        @JavascriptInterface
        fun openNotificationSettings() {
            runOnUiThread {
                if (!::website.isInitialized || !websiteReady) return@runOnUiThread
                val page = Uri.parse(website.url.orEmpty())
                if (page.scheme != "https" || page.host != "app.foodnati.com") return@runOnUiThread
                try {
                    val intent = if (Build.VERSION.SDK_INT >= 26) {
                        Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                            .putExtra(Settings.EXTRA_APP_PACKAGE, packageName)
                    } else {
                        Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                            Uri.parse("package:$packageName"))
                    }
                    startActivity(intent)
                } catch (_: Exception) {
                    website.evaluateJavascript("window.dispatchEvent(new CustomEvent('foodnatiNotificationSettingsResult',{detail:{success:false}}))", null)
                }
            }
        }

        @JavascriptInterface
        fun shareTicket(text: String) {
            if (text.isBlank()) return
            runOnUiThread {
                try {
                    val intent = Intent(Intent.ACTION_SEND).apply {
                        type = "text/plain"
                        putExtra(Intent.EXTRA_TEXT, text)
                    }
                    startActivity(Intent.createChooser(intent, "Share ticket"))
                } catch (_: android.content.ActivityNotFoundException) {
                    android.widget.Toast.makeText(this@MainActivity, "Sharing unavailable", android.widget.Toast.LENGTH_SHORT).show()
                }
            }
        }

        @JavascriptInterface
        fun shareRestaurant(title: String, text: String) {
            if (text.isBlank()) return
            runOnUiThread {
                try {
                    val shareIntent = Intent(Intent.ACTION_SEND).apply {
                        type = "text/plain"
                        putExtra(Intent.EXTRA_SUBJECT, title)
                        putExtra(Intent.EXTRA_TEXT, text)
                    }
                    startActivity(Intent.createChooser(shareIntent, if (title == "Foodnati Ticket") "Share ticket" else "Share restaurant"))
                } catch (_: android.content.ActivityNotFoundException) {
                    android.widget.Toast.makeText(this@MainActivity, "Sharing unavailable", android.widget.Toast.LENGTH_SHORT).show()
                }
            }
        }

        @JavascriptInterface
        fun openSocialLink(url: String) {
            openNativeSocialLink(Uri.parse(url))
        }


        @JavascriptInterface
        fun openDialer(number: String) {
            openNativeDialPad(number)
        }


        @JavascriptInterface
        fun haptic(style: String) {
            runOnUiThread {
                val vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    val manager = getSystemService(VIBRATOR_MANAGER_SERVICE) as VibratorManager
                    manager.defaultVibrator
                } else {
                    @Suppress("DEPRECATION")
                    getSystemService(VIBRATOR_SERVICE) as Vibrator
                }

                if (!vibrator.hasVibrator()) return@runOnUiThread

                val duration = when (style.lowercase()) {
                    "heavy", "strong" -> 65L
                    "medium" -> 40L
                    else -> 20L
                }

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    vibrator.vibrate(
                        VibrationEffect.createOneShot(
                            duration,
                            VibrationEffect.DEFAULT_AMPLITUDE
                        )
                    )
                } else {
                    @Suppress("DEPRECATION")
                    vibrator.vibrate(duration)
                }
            }
        }

        @JavascriptInterface
        fun vibrate(milliseconds: Int) {
            haptic(if (milliseconds >= 35) "medium" else "light")
        }

        @JavascriptInterface
        fun splashDone() {
            runOnUiThread { finishSplash() }
        }

        @JavascriptInterface
        fun search(query: String) {
            searchPlaces(query)
        }

        @JavascriptInterface
        fun getSaved() {
            runOnUiThread {
                overlay.evaluateJavascript(
                    "window.receiveSaved(${savedAddresses()});",
                    null
                )
            }
        }

        @JavascriptInterface
        fun useSaved(index: Int) {
            runOnUiThread {
                val saved = savedAddresses()
                if (index in 0 until saved.length()) {
                    completeLocation(saved.getJSONObject(index))
                }
            }
        }

        @JavascriptInterface
        fun mapCurrentLocation() {
            runOnUiThread {
                currentLocationRequested = true
                when {
                    !hasLocationPermission() -> openFoodnatiAppSettings()
                    !isDeviceLocationEnabled() -> openDeviceLocationSettings()
                    else -> beginLocation()
                }
            }
        }

        @JavascriptInterface
        fun addNewAddress() {
            runOnUiThread {
                locationOpenedFromWebsite = true
                // Open the map for a new address; reuse last GPS position if known.
                if (selectedLat != 0.0 || selectedLon != 0.0) {
                    openMap(selectedLat, selectedLon, selectedAddress)
                } else {
                    openMap(16.754, 81.681, "")
                }
            }
        }

        @JavascriptInterface
        fun useCurrent() {
            runOnUiThread { useCurrentLocation() }
        }

        @JavascriptInterface
        fun selectPlace(
            lat: Double,
            lon: Double,
            address: String
        ) {
            runOnUiThread {
                openMap(lat, lon, address)
            }
        }

        @JavascriptInterface
        fun pinMoved(lat: Double, lon: Double) {
            runOnUiThread {
                if (screen != "map") return@runOnUiThread
                mapAddressVersion++
                selectedLat = lat
                selectedLon = lon
            }
        }

        @JavascriptInterface
        fun resolvePinAddress(lat: Double, lon: Double) {
            runOnUiThread {
                if (screen != "map") return@runOnUiThread
                selectedLat = lat
                selectedLon = lon
                val version = ++mapAddressVersion
                reverseGeocode(lat, lon) { address ->
                    if (screen != "map" || version != mapAddressVersion) return@reverseGeocode
                    selectedAddress = address
                    overlay.evaluateJavascript(
                        "window.foodnatiShowPinAddress(${JSONObject.quote(address)});",
                        null
                    )
                }
            }
        }

        @JavascriptInterface
        fun confirmPin() {
            runOnUiThread {
                if (screen != "map") return@runOnUiThread
                val version = ++mapAddressVersion
                reverseGeocode(
                    selectedLat,
                    selectedLon
                ) { address ->
                    if (screen != "map" || version != mapAddressVersion) return@reverseGeocode
                    selectedAddress = address
                    openAddressForm()
                }
            }
        }

        @JavascriptInterface
        fun resolveFormCity() {
            val lat = selectedLat
            val lon = selectedLon
            worker.execute {
                val town = try {
                    @Suppress("DEPRECATION")
                    val a = Geocoder(this@MainActivity).getFromLocation(lat, lon, 1)?.firstOrNull()
                    val district = a?.subAdminArea.orEmpty()
                    val state = a?.adminArea.orEmpty()
                    listOf(a?.locality, a?.subLocality, a?.featureName)
                        .filterNotNull().map { it.trim() }
                        .firstOrNull { candidate ->
                            candidate.isNotBlank() &&
                                    !candidate.equals(district, true) &&
                                    !candidate.equals(state, true) &&
                                    !candidate.equals(a?.countryName, true) &&
                                    !candidate.contains("district", true) &&
                                    !candidate.contains("mandal", true) &&
                                    !candidate.matches(Regex("[0-9\\s-]+"))
                        } ?: "Town / Village unavailable"
                } catch (_: Exception) { "Town / Village unavailable" }
                runOnUiThread {
                    if (screen == "form") {
                        overlay.evaluateJavascript("window.setCity(${JSONObject.quote(town)});", null)
                    }
                }
            }
        }

        @JavascriptInterface
        fun saveForm(json: String) {
            runOnUiThread {
                try {
                    val form = JSONObject(json)

                    val name =
                        form.optString("recipientName").trim()
                    val mobile =
                        form.optString("mobile").trim()
                    val door =
                        form.optString("doorNumber").trim()
                    val city =
                        form.optString("city").trim()
                    val street =
                        form.optString("street").trim()

                    if (name.isEmpty() ||
                        mobile.length != 10 ||
                        !mobile.all { it.isDigit() } ||
                        door.isEmpty() ||
                        city.isEmpty() ||
                        false
                    ) {
                        overlay.evaluateJavascript(
                            "showValidation();", null
                        )
                        return@runOnUiThread
                    }

                    val full = listOf(
                        door,
                        form.optString("buildingName"),
                        form.optString("roomNumber")
                            .takeIf { it.isNotBlank() }
                            ?.let { "Room $it" } ?: "",
                        street,
                        city,
                        selectedAddress
                    ).filter {
                        it.isNotBlank()
                    }.joinToString(", ")

                    form.put("latitude", selectedLat)
                    form.put("longitude", selectedLon)
                    form.put("address", full)
                    form.put("mapAddress", selectedAddress)
                    form.put("fullAddress", full)

                    saveAddress(form)

                } catch (_: Exception) {
                    overlay.evaluateJavascript(
                        "showValidation();", null
                    )
                }
            }
        }

        @JavascriptInterface
        fun back() {
            runOnUiThread { navigateBack() }
        }

        @JavascriptInterface
        fun changeLocation() {
            runOnUiThread {
                locationOpenedFromWebsite = true
                openSearch()
            }
        }
        @JavascriptInterface
        fun changeMithaiLocation() {
            runOnUiThread {
                locationOpenedFromWebsite = true
                openSearch()
            }
        }

        @JavascriptInterface
        fun openLocationPicker() {
            runOnUiThread {
                locationOpenedFromWebsite = true
                openSearch()
            }
        }

        @JavascriptInterface
        fun requestLocation() {
            runOnUiThread {
                locationOpenedFromWebsite = true
                openSearch()
            }
        }
    }

    // Location-only edge swipe: one step back, from either edge.
    private var locationSwipeSide = 0
    private var locationSwipeX = 0f
    private var locationSwipeY = 0f
    private var locationSwipeScreen = ""
    private var locationSwipeCaptured = false

    override fun dispatchTouchEvent(event: android.view.MotionEvent): Boolean {
        val density = resources.displayMetrics.density
        val locationScreen = screen == "search" || screen == "map" || screen == "form"
        when (event.actionMasked) {
            android.view.MotionEvent.ACTION_DOWN -> {
                locationSwipeSide = 0
                locationSwipeCaptured = false
                if (locationScreen && (screen != "search" || selectedLocation != null)) {
                    locationSwipeX = event.x
                    locationSwipeY = event.y
                    locationSwipeScreen = screen
                    val width = root.width.toFloat()
                    locationSwipeSide = when {
                        event.x <= 24 * density -> 1
                        event.x >= width - 24 * density -> -1
                        else -> 0
                    }
                }
            }
            android.view.MotionEvent.ACTION_POINTER_DOWN -> locationSwipeSide = 0
            android.view.MotionEvent.ACTION_MOVE -> {
                if (locationSwipeSide != 0 && screen == locationSwipeScreen) {
                    val dx = (event.x - locationSwipeX) * locationSwipeSide
                    val dy = kotlin.math.abs(event.y - locationSwipeY)
                    if (!locationSwipeCaptured && dy > 18 * density && dy > kotlin.math.abs(dx)) {
                        locationSwipeSide = 0
                    } else if (!locationSwipeCaptured && dx > 16 * density && dx > dy * 1.5f) {
                        val cancel = android.view.MotionEvent.obtain(event)
                        cancel.action = android.view.MotionEvent.ACTION_CANCEL
                        super.dispatchTouchEvent(cancel)
                        cancel.recycle()
                        locationSwipeCaptured = true
                    }
                }
            }
            android.view.MotionEvent.ACTION_UP -> {
                val dx = (event.x - locationSwipeX) * locationSwipeSide
                val dy = kotlin.math.abs(event.y - locationSwipeY)
                val back = locationSwipeSide != 0 && screen == locationSwipeScreen &&
                        dx >= 70 * density && dx > dy * 1.6f && dy < 65 * density
                locationSwipeSide = 0
                if (back) {
                    if (!locationSwipeCaptured) {
                        val cancel = android.view.MotionEvent.obtain(event)
                        cancel.action = android.view.MotionEvent.ACTION_CANCEL
                        super.dispatchTouchEvent(cancel)
                        cancel.recycle()
                    }
                    locationSwipeCaptured = false
                    root.performHapticFeedback(HapticFeedbackConstants.VIRTUAL_KEY)
                    navigateBack()
                    return true
                }
                if (locationSwipeCaptured) {
                    locationSwipeCaptured = false
                    return true
                }
            }
            android.view.MotionEvent.ACTION_CANCEL -> {
                locationSwipeSide = 0
                if (locationSwipeCaptured) {
                    locationSwipeCaptured = false
                    return true
                }
            }
        }
        if (locationSwipeCaptured) return true
        return super.dispatchTouchEvent(event)
    }

    private fun navigateBack() {
        when (screen) {
            "form" -> openMap(
                selectedLat, selectedLon, selectedAddress
            )
            "map" -> openSearch()
            "search" -> {
                if (selectedLocation != null) {
                    gpsRequestVersion++
                    currentLocationRequested = false
                    locationOpenedFromWebsite = false
                    screen = "website"
                    overlay.visibility = View.GONE
                }
            }
            "website" -> {
                if (website.canGoBack()) {
                    website.goBack()
                }
            }
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        navigateBack()
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) fullscreen()
    }

    override fun onDestroy() {
        worker.shutdownNow()
        super.onDestroy()
    }

    private fun commonHead(): String = """
        <meta name="viewport"
              content="width=device-width,initial-scale=1,
              maximum-scale=1,user-scalable=no">
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css">
        <style>
        *{box-sizing:border-box}
        html,body{
          margin:0;width:100%;height:100%;
          font-family:Arial,sans-serif;
          color:#17243B;background:#fff;
        }
        button,input{font:inherit}
        button{cursor:pointer;-webkit-tap-highlight-color:transparent;tap-highlight-color:transparent}
        button:focus,button:active{outline:none}
        *{-webkit-tap-highlight-color:transparent}
        .header{
          min-height:96px;display:flex;align-items:center;
          gap:14px;padding:34px 18px 10px;
          border-bottom:1px solid #f1f1f1;
          background:white;
        }
        .back{
          border:0;background:none;
          font-size:20px;color:#111111;
          width:28px;height:34px;display:grid;place-items:center;
        }
        h3{margin:0;font-size:18px}
        .content{padding:18px 20px}
        .field{
          width:100%;height:47px;
          border:1px solid #e5e7eb;
          border-radius:11px;padding:0 13px;
          outline:none;font-size:14px;
          background:#f9fafb;
        }
        .btn{
          width:100%;height:52px;
          background:$uiPink;color:white;
          border:0;border-radius:13px;
          font-size:16px;font-weight:bold;
        }
        .item{
          width:100%;border:0;background:white;
          text-align:left;padding:15px 3px;
          border-bottom:1px solid #f1f1f1;
        }
        .item strong{display:block;font-size:14px}
        .item small{
          display:block;color:#7c8492;
          font-size:12px;margin-top:5px;
          line-height:1.5;
        }
        .label{
          color:#9096a1;font-size:11px;
          font-weight:bold;letter-spacing:1px;
          margin:22px 0 10px;
        }
        </style>
    """.trimIndent()

    private fun splashHTML(): String = """
        <!doctype html>
        <html><head>
        <meta name="viewport"
          content="width=device-width,initial-scale=1">
        <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600&display=swap"
          rel="stylesheet">
        <style>
          *{box-sizing:border-box}
          html,body{
            margin:0;width:100%;height:100%;
            background:#FF1493;overflow:hidden;
          }
          body{
            display:flex;align-items:center;
            justify-content:center;
          }
          svg{width:min(70vw,350px);overflow:visible;visibility:hidden;opacity:0}
          text{
            font:600 158px 'Fredoka',sans-serif;
            fill:white;stroke:white;stroke-width:2.5;
            paint-order:stroke fill;
            stroke-linejoin:round;
          }
        </style>
        </head><body>
        <svg id="logo" viewBox="0 0 800 210"
          xmlns="http://www.w3.org/2000/svg"></svg>
        <script>
          const word="Foodnati";
          const ns="http://www.w3.org/2000/svg";
          const svg=document.getElementById("logo");
          const group=document.createElementNS(ns,"g");
          svg.appendChild(group);
          const letters=[];

          for(const c of word){
            const el=document.createElementNS(ns,"text");
            el.textContent=c;
            el.setAttribute("y","143");
            el.setAttribute("x","-2000");
            el.style.opacity="0";
            group.appendChild(el);
            letters.push(el);
          }

          async function animateLogo(){
            try{
              await Promise.race([
                document.fonts.load('600 158px "Fredoka"'),
                new Promise(r=>setTimeout(r,1800))
              ]);
            }catch(e){}

            let cursor=0;
            letters.forEach(el=>{
              el.setAttribute("x",cursor);
              cursor+=el.getComputedTextLength()+
                (el.textContent==="t"?8:4);
            });

            const scale=Math.min(1,680/Math.max(cursor,1));
            group.setAttribute("transform",
              "translate("+((800-cursor*scale)/2)+
              " "+((210-210*scale)/2)+
              ") scale("+scale+")"
            );

            letters.forEach((el,i)=>{
              const len=Math.max(
                700,el.getComputedTextLength()*8
              );
              el.style.strokeDasharray=len;
              el.style.strokeDashoffset=len;
              el.style.fillOpacity=0;

              const start=50+i*155;
              const end=start+240;

              el.animate([
                {offset:0,strokeDashoffset:len,fillOpacity:0},
                {offset:start/2400,strokeDashoffset:len,fillOpacity:0},
                {offset:end/2400,strokeDashoffset:0,fillOpacity:0},
                {offset:(end+60)/2400,strokeDashoffset:0,fillOpacity:1},
                {offset:1,strokeDashoffset:0,fillOpacity:1}
              ],{
                duration:2400,
                fill:"forwards",
                easing:"linear"
              });
            });

            requestAnimationFrame(()=>{
              letters.forEach(el=>{el.style.opacity="1";});
              svg.style.visibility="visible";
              svg.style.opacity="1";
            });

            setTimeout(()=>{
              FoodnatiAndroid.splashDone();
            },2400);
          }

          animateLogo();
        </script>
        </body></html>
    """.trimIndent()

    private fun searchHTML(): String = """
        <!doctype html><html><head>
        <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600&display=swap" rel="stylesheet">
        <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css" rel="stylesheet">
        <style>
        *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
        html,body{margin:0;min-height:100%;background:#f5f6f8;color:#292929;font-family:Poppins,Arial,sans-serif}
        button,input{font-family:inherit}button{cursor:pointer}
        .sticky{position:sticky;top:0;z-index:10;background:#fff;padding:calc(20px + env(safe-area-inset-top,0px)) 18px 12px}
        .sticky h2{font-size:14px;font-weight:500;margin:0}
        .location-heading-row{display:flex;align-items:center;justify-content:flex-start;gap:10px;margin:0 0 15px;min-height:26px}
        .location-back{display:flex;align-items:center;justify-content:center;width:28px;height:28px;border:0;background:transparent;color:#292929;font-size:16px;padding:0}
        .search{display:flex;align-items:center;height:42px;border:1px solid #e9e9e9;border-radius:9px;background:#fafafa}
        .search input{flex:1;min-width:0;border:0;outline:0;background:transparent;padding:0 12px;font-size:12px;color:#292929}
        .search i{color:#666;font-size:13px;margin:0 13px}
        .actions{background:#fff;padding:1px 18px 15px}
        .action-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin-top:13px}
        .action{height:42px;display:flex;align-items:center;justify-content:center;gap:6px;min-width:0;padding:0 5px;border:1px solid #e9e9e9;border-radius:9px;background:#fff;font-size:10px;font-weight:500;color:#333;white-space:nowrap}
        .action>i{color:#16a34a;font-size:17px}
        .plus{display:flex;align-items:center;justify-content:center;width:17px;height:17px;border:1px solid #bce9c8;border-radius:4px;background:#e9f8ed;color:#16a34a}
        .content{padding:20px 18px 35px}
        .heading{font-size:11px;font-weight:500;letter-spacing:.8px;color:#9298a3;margin:0 0 14px}
        .container{border:1px solid #ededed;background:#fff;border-radius:10px;overflow:hidden}
        .item{display:flex;align-items:flex-start;gap:12px;width:100%;padding:16px 14px;border:0;border-bottom:1px solid #eee;background:#fff;text-align:left;color:#292929}
        .item:last-child{border-bottom:0}.icon{display:flex;align-items:center;justify-content:center;width:34px;height:34px;flex-shrink:0;background:#f3f4f6;border:1px solid #ededed;border-radius:8px;color:#555;font-size:16px}
        .info{flex:1;min-width:0}.name{font-size:12px;font-weight:500;margin-bottom:5px}.subtitle{font-size:10.5px;line-height:1.7;color:#858585;overflow-wrap:anywhere}
        .message{font-size:12px;color:#9298a3;text-align:center;padding:28px 12px}.spinner{width:22px;height:22px;border:2px solid #d9f0df;border-top-color:#16a34a;border-radius:50%;animation:spin .7s linear infinite;margin:16px auto}@keyframes spin{to{transform:rotate(360deg)}}
        #resultsSection{display:none}#savedSection.empty .heading,#savedSection.empty #savedResults{display:none}
        
        </style></head><body>
        <div class="sticky"><div class="location-heading-row">${if (locationOpenedFromWebsite) "<button type=\"button\" class=\"location-back\" onclick=\"FoodnatiAndroid.back()\" aria-label=\"Back to website\"><i class=\"fa-solid fa-arrow-left\"></i></button>" else ""}<h2>Select your location</h2></div><div class="search"><input id="q" type="search" placeholder="Search an area or address" autocomplete="off"><i class="fa-solid fa-magnifying-glass"></i></div></div>
        <div class="actions"><div class="action-row"><button class="action" onclick="FoodnatiAndroid.haptic('light');FoodnatiAndroid.useCurrent()"><i class="fa-solid fa-location-crosshairs"></i><span>Use current location</span></button><button class="action" onclick="FoodnatiAndroid.haptic('light');FoodnatiAndroid.addNewAddress()"><span class="plus"><i class="fa-solid fa-plus"></i></span><span>Add new address</span></button></div></div>
        <main class="content"><section id="resultsSection"><h3 class="heading">LOCATION RESULTS</h3><div class="container" id="results"></div></section><section id="savedSection" class="empty"><h3 class="heading">SAVED ADDRESSES</h3><div class="container" id="savedResults"></div><div class="message" id="savedEmpty">No saved addresses yet</div></section></main>
        <script>
        const q=document.getElementById('q'),results=document.getElementById('results');let timer=null,searchTimeout=null;
        function makeItem(title,subtitle,icon,fn){const b=document.createElement('button');b.className='item';const ico=document.createElement('div');ico.className='icon';const i=document.createElement('i');i.className='fa-solid fa-'+icon;ico.appendChild(i);const info=document.createElement('div');info.className='info';const n=document.createElement('div');n.className='name';n.textContent=title;const sub=document.createElement('div');sub.className='subtitle';sub.textContent=subtitle;info.append(n,sub);b.append(ico,info);b.onclick=()=>{
  FoodnatiAndroid.haptic("light");
  fn();
};
return b}
        function showMessage(t){results.replaceChildren();const d=document.createElement('div');d.className='message';d.textContent=t;results.appendChild(d)}
        q.addEventListener('input',()=>{clearTimeout(timer);clearTimeout(searchTimeout);const text=q.value.trim();document.getElementById('resultsSection').style.display=text?'block':'none';document.getElementById('savedSection').style.display=text?'none':'block';results.replaceChildren();if(!text)return;results.innerHTML='<div class="spinner"></div>';timer=setTimeout(()=>FoodnatiAndroid.search(text),280);searchTimeout=setTimeout(()=>{if(q.value.trim()===text)showMessage('No locations found. Try another area.')},9000)});
        window.receiveResults=function(payload){if(payload.query!==q.value.trim())return;clearTimeout(searchTimeout);results.replaceChildren();if(!payload.places.length){showMessage('No locations found. Try another area.');return}payload.places.forEach(place=>results.appendChild(makeItem(place.title,place.subtitle,'location-dot',()=>FoodnatiAndroid.selectPlace(place.latitude,place.longitude,place.subtitle))))};
        window.receiveSaved=function(items){const box=document.getElementById('savedResults');box.replaceChildren();const empty=!items.length;document.getElementById('savedSection').classList.toggle('empty',empty);document.getElementById('savedEmpty').style.display=empty?'block':'none';items.forEach((x,i)=>box.appendChild(makeItem((x.recipientName||x.name||'Address')+' ('+(x.recipientType||x.type||'Home')+')',x.fullAddress||x.address||'','house',()=>FoodnatiAndroid.useSaved(i))))};
        FoodnatiAndroid.getSaved();
        </script></body></html>
    """.trimIndent()

    private fun mapHTML(
        lat: Double,
        lon: Double,
        address: String
    ): String {
        val safeAddress = JSONObject.quote(address)

        return """
        <!doctype html><html><head>
        ${commonHead()}
        <style>
          body{display:flex;flex-direction:column;background:#fff}
          #map{width:100%;height:100%}
          .mapwrap{position:relative;flex:1;min-height:0;background:#f5f5f5}
          .pin{
            position:absolute;left:50%;top:50%;
            transform:translate(-50%,-100%);
            z-index:5;pointer-events:none;
            width:35px;height:45px;display:flex;align-items:center;justify-content:center;color:#16a34a;font-size:41px;
            filter:drop-shadow(0 3px 3px #0004);
          }
          /* Location pin bottom ripple waves */
          .pin-wave {
            position: absolute;
            left: 50%;
            bottom: -2px;
            width: 14px;
            height: 14px;
            border: 2px solid #16a34a;
            border-radius: 50%;
            transform: translateX(-50%) scale(0.3);
            opacity: 0;
            animation: pinRipple 2s ease-out infinite;
            pointer-events: none;
          }

          .pin-wave:nth-child(2) {
            animation-delay: 0.65s;
          }

          .pin-wave:nth-child(3) {
            animation-delay: 1.3s;
          }

          @keyframes pinRipple {
            0% {
              transform: translateX(-50%) scale(0.3);
              opacity: 0.65;
            }
            100% {
              transform: translateX(-50%) scale(3.5);
              opacity: 0;
            }
          }
          .pin i{display:block;line-height:1;-webkit-text-stroke:1.4px white;text-shadow:0 2px 5px #0003}
          .bottom{padding:20px 20px 23px;background:white;border-radius:20px 20px 0 0;box-shadow:0 -3px 20px #0001}
          .map-address-row{display:flex;align-items:flex-start;gap:12px}
          .map-bottom-icon{width:34px;height:34px;flex-shrink:0;display:grid;place-items:center;background:#e9f8ed;border:1px solid #bce9c8;border-radius:8px;color:#16a34a;font-size:19px}
         .map-address-details {
             flex: 1;
             min-width: 0;
             display: flex;
             flex-direction: column;
             gap: 3px;
         }

         .map-address-details strong {
             display: block;
             font-size: 13px;
             font-weight: 500;
             line-height: 1.35;
             margin: 0;
         }

         .bottom p {
             margin: 0;
             padding: 0;
             font-size: 13px;
             color: #7c8492;
             line-height: 1.45;
             overflow-wrap: anywhere;
         }

         .bottom {
             height: auto;
             padding: 16px 20px 20px;
             background: white;
             border-radius: 20px 20px 0 0;
             box-shadow: 0 -3px 20px #0001;
         }
          .bottom .btn{background:#16a34a;height:46px;font-size:12px;font-weight:500;border-radius:10px;margin-top:18px}
          .map-current{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);z-index:8;white-space:nowrap;background:#fff;border:0;border-radius:25px;padding:13px 18px;font-size:11px;box-shadow:0 2px 12px #0002}
          .map-current i{color:#16a34a;font-size:17px;margin-right:8px}
         
          .address-shimmer{display:none;flex-direction:column;gap:9px;margin:12px 0 13px;min-height:36px}.address-shimmer .line{display:block;height:13px;border-radius:7px;background:linear-gradient(100deg,#e5e7eb 15%,#f5f6f7 48%,#e5e7eb 82%);background-size:220% 100%;animation:addressShimmer 1.2s ease-in-out infinite}.address-shimmer .line:first-child{width:94%}.address-shimmer .line:last-child{width:68%}
          @keyframes addressShimmer{to{background-position-x:-200%}}
          .map-search{position:absolute;top:44px;left:66px;right:18px;z-index:8;background:white;border-radius:12px;box-shadow:0 3px 15px #0002;overflow:visible}
          .map-search input{width:100%;height:40px;padding:0 42px 0 12px;border:0;outline:none;border-radius:12px;background:white;color:#171717;font-size:14px}
          .map-search-icon{position:absolute;right:13px;top:12px;color:#777;font-size:15px;pointer-events:none}
          .map-suggestions{display:none;max-height:210px;overflow-y:auto;background:white;border-radius:0 0 12px 12px}
          .map-current {
              font-size: 0;
          }

          .map-current i {
              font-size: 17px;
          }

          .map-current::after {
              content: "Current Location";
              display: inline-block;
              font-size: 11px;
              transform: translateY(-3px);
          } 
          .map-bottom-icon {
              width: 34px;
              height: 34px;
              flex-shrink: 0;
              display: grid;
              place-items: center;
              background: transparent;
              border: none;
              border-radius: 0;
              padding: 0;
          }

          .map-bottom-icon img {
              width: 34px;
              height: 34px;
              object-fit: contain;
              display: block;
          }
          .map-suggestions button{display:block;width:100%;border:0;border-top:1px solid #eee;background:white;text-align:left;padding:12px 14px;color:#222;font-size:13px}
        
          .fnActionSlot{position:relative;height:48px;margin-top:18px;overflow:hidden}
          .fnActionSlot .btn{position:absolute;inset:0;margin:0;height:48px;transform:translateY(110%);opacity:0;visibility:hidden;transition:transform .3s ease,opacity .3s ease,visibility .3s}
          .fnActionSlot.zoomReady .btn{transform:translateY(0);opacity:1;visibility:visible}
          .fnActionSlot .btn:disabled{opacity:.65}
          .fnHint{position:absolute;inset:0;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 10px;background:#FCEBED;border-radius:10px;color:#DF4667;font-size:11px;line-height:1.5;transition:transform .3s ease,opacity .3s ease,visibility .3s}
          .zoomReady .fnHint{transform:translateY(-110%);opacity:0;visibility:hidden}
          .fnDemo{position:relative;width:40px;height:40px;flex-shrink:0;border-radius:50%;overflow:hidden;border:1px solid #D4D8D1;background:#EAE9DF}
          .fnMiniMap{position:absolute;width:150%;height:150%;left:-25%;top:-25%;animation:fnPan 4s ease-in-out infinite}
          .fnMiniPin{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:19px;line-height:1;color:#16a34a;-webkit-text-stroke:.65px white;filter:drop-shadow(0 1px 2px #0003)}
          @keyframes fnPan{0%,100%{transform:rotate(-15deg) scale(1)}25%{transform:rotate(-15deg) translate(-5px,3px) scale(1.15)}65%{transform:rotate(-15deg) translate(4px,-4px) scale(1.8)}85%{transform:rotate(-15deg) scale(1.5)}}
          @media(prefers-reduced-motion:reduce){.fnMiniMap{animation:none}.fnHint,.fnActionSlot .btn{transition:none}}
</style>
        </head><body>

        <div class="mapwrap">
          <div id="map"></div>
          <div class="map-search">
            <input id="mapSearch" type="search" placeholder="Search an area or address" autocomplete="off" aria-label="Search location on map" style="font-size:16px">
            <i class="fa-solid fa-magnifying-glass map-search-icon" aria-hidden="true"></i>
            <div class="map-suggestions" id="mapSuggestions"></div>
          </div>
          <button class="back" style="position:absolute;top:44px;left:18px;z-index:9;width:40px;height:40px;background:#fff;border-radius:50%;box-shadow:0 2px 12px #0002"onclick="FoodnatiAndroid.haptic('light');FoodnatiAndroid.back()" aria-label="Back"><i class="fa-solid fa-arrow-left"></i></button>
          <button class="map-current" onclick="FoodnatiAndroid.haptic('light');FoodnatiAndroid.mapCurrentLocation()"><i class="fa-solid fa-location-crosshairs"></i>Current Location</button>
    <div class="pin" aria-label="Selected location">
  <span class="pin-wave"></span>
  <span class="pin-wave"></span>
  <span class="pin-wave"></span>
  <i class="fa-solid fa-location-dot"
     style="position:relative;z-index:2"></i>
</div>
        </div>

        <div class="bottom">
          <div class="map-address-row"><div class="map-bottom-icon">
    <img src="file:///android_asset/images/cl.png" alt="">
</div><div class="map-address-details">
          <strong id="placeName">Selected Location</strong>
          <p id="address"></p>
          <div id="addressShimmer" class="address-shimmer" aria-label="Loading address"><span class="line"></span><span class="line"></span></div>
          </div></div>
          <div class="fnActionSlot" id="fnActionSlot">
          <div class="fnHint"><span>Zoom in to place the pin at exact delivery location</span><div class="fnDemo" aria-hidden="true"><svg class="fnMiniMap" viewBox="0 0 120 120"><rect width="120" height="120" fill="#EAE9DF"/><path d="M96 0Q68 35 102 67T100 120H120V0Z" fill="#ACD7EC"/><g fill="#BADBA9"><rect x="8" y="8" width="24" height="27" rx="3"/><rect x="55" y="78" width="25" height="30" rx="4"/></g><g fill="#D1CEC4"><rect x="49" y="8" width="16" height="21" rx="2"/><rect x="10" y="53" width="17" height="23" rx="2"/><rect x="49" y="49" width="20" height="15" rx="2"/></g><path d="M40 0V120M0 42H120M0 84H95M78 0V70" stroke="#fff" stroke-width="8" fill="none"/></svg><i class="fa-solid fa-location-dot fnMiniPin"></i></div></div>
          <button class="btn" id="fnConfirm" disabled onclick="if(!this.disabled){this.disabled=true;FoodnatiAndroid.haptic('light');FoodnatiAndroid.confirmPin()}">Confirm and Proceed</button></div>
        </div>

        <script>
          const addressElement=document.getElementById("address");
          const addressShimmer=document.getElementById("addressShimmer");
          addressElement.textContent=$safeAddress;
          const actionSlot=document.getElementById("fnActionSlot");
          const confirmButton=document.getElementById("fnConfirm");
          let zoomReady=false, addressReady=false;
          function updateConfirm(){actionSlot.classList.toggle("zoomReady",zoomReady);confirmButton.disabled=!zoomReady||!addressReady;}
          let addressLoadingStarted=0;
          let addressResultTimer=null;
          function showAddressLoading(){
            addressReady=false;updateConfirm();
            clearTimeout(addressResultTimer);
            addressLoadingStarted=Date.now();
            addressElement.textContent="";
            addressElement.style.display="none";
            addressShimmer.style.display="flex";
          }
          if(!addressElement.textContent.trim()) showAddressLoading();
          window.foodnatiShowPinAddress=function(text){
            clearTimeout(addressResultTimer);
            const elapsed=Date.now()-addressLoadingStarted;
            const showResult=()=>{
              addressShimmer.style.display="none";
              addressElement.style.display="block";
              addressElement.textContent=text || "Location selected";
              addressReady=true;updateConfirm();
              document.getElementById("placeName").textContent=(text||"Selected Location").split(',')[0];
            };
            if(addressShimmer.style.display==="flex" && elapsed<550){
              addressResultTimer=setTimeout(showResult,550-elapsed);
            } else showResult();
          };
          function initFoodnatiMap(){
            if(!window.google || !google.maps){
              window.foodnatiShowPinAddress("Google Maps could not load. Check internet or Maps API key.");
              return;
            }
            const map=new google.maps.Map(document.getElementById("map"),{
              center:{lat:$lat,lng:$lon},zoom:17,
              mapTypeId:"roadmap",disableDefaultUI:true,
              gestureHandling:"greedy",clickableIcons:false,
              keyboardShortcuts:false,fullscreenControl:false,mapTypeControl:false,streetViewControl:false
            });
            const geocoder=new google.maps.Geocoder();
            map.addListener("zoom_changed",()=>{
              if(map.getZoom()<19){zoomReady=false;updateConfirm();}
            });
            window.foodnatiMoveToCurrentLocation = function(lat, lon) {
                map.panTo({lat: lat, lng: lon});
                map.setZoom(17);
            };
            const searchInput=document.getElementById("mapSearch");
            const suggestions=document.getElementById("mapSuggestions");
            let searchTimer=null;
            searchInput.addEventListener("input",()=>{
              clearTimeout(searchTimer);
              const query=searchInput.value.trim();
              suggestions.replaceChildren();
              suggestions.style.display="none";
              if(query.length<3)return;
              searchTimer=setTimeout(()=>{
                geocoder.geocode({address:query,region:"IN"},(results,status)=>{
                  if(query!==searchInput.value.trim())return;
                  suggestions.replaceChildren();
                  if(status!=="OK"||!results?.length)return;
                  results.slice(0,5).forEach(result=>{
                    const button=document.createElement("button");
                    button.type="button";
                    button.textContent=result.formatted_address;
                    button.addEventListener("click",()=>{
                      map.setCenter(result.geometry.location);
                      map.setZoom(17);
                      searchInput.value=result.formatted_address;
                      suggestions.style.display="none";
                      searchInput.blur();
                      mapHaptic("light");
                    });
                    suggestions.appendChild(button);
                  });
                  suggestions.style.display="block";
                });
              },400);
            });
           let addressTimer=null;
let mapDragging=false;

function mapHaptic(kind="light"){
  try {
    if (window.FoodnatiAndroid &&
        typeof window.FoodnatiAndroid.haptic === "function") {
      window.FoodnatiAndroid.haptic(kind);
    }
  } catch(e) {
    console.log("Haptic error:", e);
  }
}
            const mapElement = document.getElementById("map");

let touchStartX = 0;
let touchStartY = 0;
let touchMoved = false;

mapElement.addEventListener("touchstart", (e) => {
  if (!e.touches.length) return;

  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
  touchMoved = false;

  mapHaptic("light");
}, { passive: true });

mapElement.addEventListener("touchmove", (e) => {
  if (!e.touches.length || touchMoved) return;

  const dx = e.touches[0].clientX - touchStartX;
  const dy = e.touches[0].clientY - touchStartY;

  if (Math.hypot(dx, dy) > 12) {
    touchMoved = true;
    mapHaptic("medium");
  }
}, { passive: true });

mapElement.addEventListener("touchend", () => {
  if (touchMoved) {
    mapHaptic("light");
  }
}, { passive: true });
            map.addListener("center_changed",()=>{
              const center=map.getCenter();
              if(center){
                FoodnatiAndroid.pinMoved(center.lat(),center.lng());
                clearTimeout(addressTimer);
                showAddressLoading();
              }
            });
            map.addListener("idle",()=>{
              zoomReady=map.getZoom()>=19;updateConfirm();
              const center=map.getCenter();
              if(!center)return;
              clearTimeout(addressTimer);
              addressTimer=setTimeout(()=>{
                FoodnatiAndroid.resolvePinAddress(center.lat(),center.lng());
              },350);
            });
          }
         
        </script>
        <script async defer src="https://maps.googleapis.com/maps/api/js?key=AIzaSyD2hgcJp6XDdASnobecdVBlq4KBc_UYCvI&callback=initFoodnatiMap"></script>
        </body></html>
        """.trimIndent()
    }

    private fun formHTML(): String {
        val safeAddress = JSONObject.quote(selectedAddress)
        return """
        <!doctype html><html><head>
        <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600&display=swap" rel="stylesheet">
        <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css" rel="stylesheet">
        <style>
        *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}html,body{margin:0;height:100%;font-family:Poppins,Arial,sans-serif;background:#f5f6f8;color:#292929}button,input{font-family:inherit}button{cursor:pointer}
        body{display:flex;flex-direction:column}.navbar{min-height:0;display:flex;align-items:center;gap:13px;padding:38px 18px 5px;background:white;border-bottom:1px solid #f0f0f0}
        .back{border:0;background:none;color:#333;font-size:17px;padding:6px}.navcity{font-size:12px;font-weight:500;white-space:nowrap}.navaddress{font-size:12px;color:#777;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .scroll{flex:1;overflow:auto;padding:10px 18px 110px}.section{margin-bottom:25px}.heading{font-size:11px;font-weight:500;letter-spacing:.8px;color:#9298a3;margin:0 0 13px}
        .card{background:#fff;border:1px solid #ededed;border-radius:14px;padding:16px 14px;display:flex;flex-direction:column;gap:15px}
        .types{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.type{height:43px;border:1px solid #e6e6e6;border-radius:12px;background:#fafafa;color:#777;font-size:11px;font-weight:500}.type i{margin-right:7px}.type.active{background:#e9f8ed;border-color:#16a34a;color:#16a34a}
        .float{position:relative;width:100%;isolation:isolate}.float input{width:100%;height:49px;padding:12px 15px 7px;border:1px solid #e6e6e6;border-radius:13px;background:#fafafa;outline:0;font-size:16px;color:#292929;transition:border-color .2s}.float label{position:absolute;left:15px;top:50%;transform:translateY(-50%);padding:0 5px;margin-left:-5px;background:#fafafa;color:#999;font-size:12px;pointer-events:none;white-space:nowrap;transition:top .18s,font-size .18s,color .18s;z-index:3}
        .float input:focus{border-color:#16a34a;background:#fff}.float input:focus+label,.float input:not(:placeholder-shown)+label{top:0;font-size:10px;color:#16a34a;background:#fff;z-index:5}.float input:not(:focus):not(:placeholder-shown)+label{color:#777}
        .float input.invalid{border:1.5px solid #e53935;background:#fff7f7}.float input.invalid+label{color:#e53935;background:#fff}
        .readonly{min-height:49px;padding:8px 15px;background:#fafafa;border:1px solid #e6e6e6;border-radius:13px}.readonly small{display:block;font-size:10px;color:#777}.readonly span{font-size:12px;line-height:1.6;overflow-wrap:anywhere}
        /* Disable text long-press selection/copy/share, keep text fields editable. */
        body,body *:not(input):not(textarea){-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
        input,textarea{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}
        .footer{position:fixed;bottom:0;left:0;right:0;padding:12px 18px 18px;background:#fff;border-top:1px solid #eee}.save{height:48px;width:100%;border:0;border-radius:11px;background:#16a34a;color:#fff;font-size:13px;font-weight:500}
        </style></head><body>
        <div class="navbar"><button class="back" onclick="FoodnatiAndroid.back()"><i class="fa-solid fa-arrow-left"></i></button><span class="navcity" id="navcity">Location</span><span style="color:#aaa">|</span><span class="navaddress" id="navaddress"></span></div>
        <main class="scroll">
        <section class="section"><h3 class="heading">RECEIVER DETAILS</h3><div class="card">
        <div class="float"><input id="name" placeholder=" " autocomplete="name"><label for="name">Receiver Name</label></div>
        <div class="float"><input id="mobile" type="tel" inputmode="numeric" maxlength="10" placeholder=" " autocomplete="tel"><label for="mobile">Receiver Mobile</label></div>
        </div></section>
        <section class="section"><h3 class="heading">LOCATION DETAILS</h3><div class="card">
        <div class="types"><button class="type active" onclick="setType(this,'Home')"><i class="fa-solid fa-house"></i>Home</button><button class="type" onclick="setType(this,'Office')"><i class="fa-solid fa-briefcase"></i>Office</button><button class="type" onclick="setType(this,'Others')"><i class="fa-solid fa-tag"></i>Others</button></div>
        <div class="readonly"><small>City Name</small><span id="cityDisplay">Detecting town / village...</span></div>
        <div class="readonly"><small>Full Address</small><span id="fullAddress"></span></div>
        <div class="float"><input id="door" placeholder=" "><label for="door">House / Floor Number</label></div>
        <div class="float"><input id="building" placeholder=" "><label for="building">Building / Street</label></div>
        <div class="float"><input id="saveAs" placeholder=" " maxlength="40"><label for="saveAs">Save Address As</label></div>
        </div></section></main>
        <div class="footer"><button class="save" onclick="save()">Save Address</button></div>
        <script>
        const address=$safeAddress;document.getElementById('fullAddress').textContent=address;document.getElementById('navaddress').textContent=address;
        let city='',recipientType='Home';const timers={};
        function setType(b,t){recipientType=t;document.querySelectorAll('.type').forEach(x=>x.classList.remove('active'));b.classList.add('active')}
        function setCity(value){city=value||'Town / Village unavailable';document.getElementById('cityDisplay').textContent=city;document.getElementById('navcity').textContent=city}
        // Native Android Geocoder resolves locality, town or village, not district.
        FoodnatiAndroid.resolveFormCity();
        const val=id=>document.getElementById(id).value.trim();
        function clearError(id){const e=document.getElementById(id);e.classList.remove('invalid');if(timers[id])clearTimeout(timers[id])}
        function validate(){let first=null;for(const id of ['name','mobile','door','building']){const e=document.getElementById(id);const bad=id==='mobile'?!/^[0-9]{10}$/.test(val(id)):!val(id);clearError(id);if(bad){e.classList.add('invalid');timers[id]=setTimeout(()=>clearError(id),3000);if(!first)first=e}}if(first){first.scrollIntoView({behavior:'smooth',block:'center'});FoodnatiAndroid.haptic('medium')}return !first}
        document.getElementById('mobile').addEventListener('input',e=>e.target.value=e.target.value.replace(/\D/g,'').slice(0,10));
        for(const id of ['name','mobile','door','building'])document.getElementById(id).addEventListener('input',()=>clearError(id));
        function showValidation(){validate()}
        function save(){if(!validate())return;FoodnatiAndroid.saveForm(JSON.stringify({recipientType,recipientName:val('name'),mobile:val('mobile'),doorNumber:val('door'),buildingName:val('building'),roomNumber:'',city,street:val('saveAs')}))}
        document.addEventListener("click", function(e) {
          const button = e.target.closest("button");
          if (button) {
            try {
              FoodnatiAndroid.haptic("light");
            } catch (err) {}
          }
        });
        </script></body></html>
        """.trimIndent()
    }

}

// Apps de Android de Ga Corporation: Graphical OS, OpenG y Futurepad. Las construye GitHub.
// Cada una abre su sistema web y tiene canales de aviso propios (Llamadas, Chat, GaMail...).
plugins {
    id("com.android.application")
    id("com.google.gms.google-services")
}

android {
    namespace = "com.gacorp.app"
    compileSdk = 34

    defaultConfig {
        minSdk = 24
        targetSdk = 34
        versionCode = (System.getenv("GA_VERSION_CODE") ?: "1").toInt()
        versionName = System.getenv("GA_VERSION_NAME") ?: "1.0"
    }

    signingConfigs {
        create("ga") {
            storeFile = file("../ga.keystore")
            storePassword = System.getenv("KEYSTORE_PASS")
            keyAlias = "ga"
            keyPassword = System.getenv("KEYSTORE_PASS")
        }
    }

    flavorDimensions += "os"
    productFlavors {
        create("gos") {
            dimension = "os"
            applicationId = "com.gacorp.graphicalos"
            resValue("string", "app_name", "Graphical OS")
            resValue("string", "ga_access_label", "GaBot Pro (Graphical OS)")
            buildConfigField("String", "START_URL", "\"https://ga-corporation.vercel.app/gos\"")
            buildConfigField("String", "OS_KEY", "\"gos\"")
        }
        create("openg") {
            dimension = "os"
            applicationId = "com.gacorp.openg"
            resValue("string", "app_name", "OpenG")
            resValue("string", "ga_access_label", "GaBot Pro (OpenG)")
            buildConfigField("String", "START_URL", "\"https://ga-corporation.vercel.app/openg\"")
            buildConfigField("String", "OS_KEY", "\"openg\"")
        }
        create("futurepad") {
            dimension = "os"
            applicationId = "com.gacorp.futurepad"
            resValue("string", "app_name", "Futurepad")
            resValue("string", "ga_access_label", "GaBot Pro (Futurepad)")
            buildConfigField("String", "START_URL", "\"https://ga-corporation.vercel.app/futurepad\"")
            buildConfigField("String", "OS_KEY", "\"fp\"")
        }
    }

    buildTypes {
        getByName("release") {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("ga")
        }
    }

    buildFeatures { buildConfig = true }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    implementation(platform("com.google.firebase:firebase-bom:33.5.1"))
    implementation("com.google.firebase:firebase-messaging")
    implementation("androidx.core:core:1.13.1")
    implementation("androidx.browser:browser:1.8.0")
}

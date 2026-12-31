# 6.0: the build leaves out code nothing uses (the APK went from 14 MB to a few). Names stay readable, for error reports.
-dontobfuscate
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod,SourceFile,LineNumberTable

# The app itself is small: all of it stays.
-keep class com.tracker.widgets.** { *; }

# The script engine that lays the pictures out finds its own parts by name.
-keep class org.mozilla.javascript.** { *; }
-keep class org.mozilla.classfile.** { *; }
-dontwarn org.mozilla.javascript.**
-dontwarn java.beans.**
-dontwarn javax.script.**
-dontwarn jdk.dynalink.**

-keep class com.caverock.androidsvg.** { *; }

// نقطة تشغيل غلاف Tauri.
// لا أوامر (Commands) ولا Plugins في هذه المرحلة؛ الواجهة تعمل كاملة
// من الملفات المحلية دون إنترنت، وتُضاف الأوامر عند الحاجة الفعلية فقط.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("حدث خطأ أثناء تشغيل تطبيق نظام إدارة الفواتير");
}

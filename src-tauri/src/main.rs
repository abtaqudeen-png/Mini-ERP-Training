// منع ظهور نافذة طرفية إضافية على Windows في نسخة الإنتاج
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    mini_erp_training_lib::run()
}

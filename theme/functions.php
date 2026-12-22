<?php
add_action('after_setup_theme',function(){add_theme_support('title-tag');});
add_action('wp_enqueue_scripts',function(){wp_enqueue_style('skillnest',get_stylesheet_uri(),[], '1.0');});
add_action('customize_register',function($wp){
 $wp->add_setting('skillnest_contact',['sanitize_callback'=>'sanitize_email']);
 $wp->add_control('skillnest_contact',['section'=>'title_tagline','label'=>'Public contact email','type'=>'email']);
 $wp->add_setting('skillnest_app',['sanitize_callback'=>'esc_url_raw']);
 $wp->add_control('skillnest_app',['section'=>'title_tagline','label'=>'SkillNest dashboard URL','type'=>'url']);
});
add_action('after_switch_theme',function(){
 foreach(['Home','About','Courses','Contact'] as $name){
  $page=get_page_by_path(strtolower($name));
  $id=$page?$page->ID:wp_insert_post(['post_type'=>'page','post_status'=>'publish','post_title'=>$name]);
  if($name==='Home' && $id && !is_wp_error($id) && !get_option('page_on_front')){
   update_option('show_on_front','page');
   update_option('page_on_front',$id);
  }
 }
});
function sn_url($slug){
 $page=get_page_by_path($slug);
 return $page?get_permalink($page):home_url('/');
}

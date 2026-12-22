<!doctype html><html <?php language_attributes(); ?>><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><?php wp_head(); ?></head>
<body><?php wp_body_open(); $app=get_theme_mod('skillnest_app')?:sn_url('courses'); ?>
<header><nav><a class="logo" href="<?php echo esc_url(home_url('/')); ?>">SkillNest</a>
<?php foreach(['Home','About','Courses','Contact'] as $name): ?>
<a href="<?php echo esc_url(sn_url(strtolower($name))); ?>"><?php echo esc_html($name); ?></a>
<?php endforeach; ?><a class="btn" href="<?php echo esc_url($app); ?>">Open app →</a></nav></header>
<main>
<?php if(is_page('about')): ?>
<section><article><small>About SkillNest</small><h1>Learn by <em>making.</em></h1><p>We help students finish a small, useful project between classes. Every workshop starts with an outcome, from a working API to a first client pitch.</p><a class="btn" href="<?php echo esc_url(sn_url('courses')); ?>">Explore courses →</a></article><div class="art Design"><span>✽</span></div></section>
<?php elseif(is_page('contact')): ?>
<section><article><small>Contact</small><h1>Let’s <em>talk.</em></h1><p>Need help choosing a workshop? Tell us what you want to build and how much time you have.</p>
<?php $email=sanitize_email(get_theme_mod('skillnest_contact')?:'hello@example.test'); ?><a class="btn" href="mailto:<?php echo esc_attr($email); ?>"><?php echo esc_html($email); ?></a></article><div class="art Business"><span>→</span></div></section>
<?php else: if(is_front_page()): ?>
<section><article><small>✦　Short courses for students</small><h1>Small steps.<br><em>Real skills.</em></h1><p>Make a prototype, code a poster or pitch an idea. Build something you can show in two hours or less.</p><a class="btn" href="<?php echo esc_url(sn_url('courses')); ?>">Explore courses →</a></article><div class="art hero"><span>✽</span></div></section><h2>Start with a favorite</h2>
<?php else: ?><h1>Short <em>courses.</em></h1><?php endif; ?>
<div class="grid"><?php
$rows=json_decode(file_get_contents(__DIR__.'/courses.json'),true);
foreach(array_slice($rows,0,is_front_page()?3:6) as [$title,$cat,$time,$summary]): ?>
<a class="card" href="<?php echo esc_url($app); ?>"><div class="art <?php echo esc_attr($cat); ?>"><span><?php echo esc_html(['Design'=>'✽','Code'=>'</>','Business'=>'→'][$cat]); ?></span></div><article><small><?php echo esc_html("$cat / $time"); ?></small><h3><?php echo esc_html($title); ?> →</h3><p><?php echo esc_html($summary); ?></p></article></a>
<?php endforeach; ?></div><?php endif; ?>
<?php if(is_page() && have_posts()){the_post();the_content();} ?></main><?php wp_footer(); ?></body></html>

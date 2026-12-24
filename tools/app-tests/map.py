# The map of India in the app and on Boot: tap a state, tap a district, share, find, filter, Hindi, keyboard, and nothing sideways.
from playwright.sync_api import sync_playwright
import sys
R='http://localhost:8830/'
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in(320,390,1200):
        for u in('app/#/map','boot/india/'):
            c=b.new_context(viewport={'width':w,'height':800},service_workers='block');g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto(R+u);g.wait_for_selector('[data-ready]',timeout=15000)
            assert g.locator('.im-svg .s path').count()==36
            g.wait_for_timeout(300);g.locator('.im-kinds [data-g="2"]').click();assert 'color-mix' in (g.locator('.im-svg .s path[data-k="telangana"]').get_attribute('style') or '')
            g.locator('.im-list [data-k="uttar-pradesh"]').click();g.wait_for_selector('.im-svg .d path[data-k="kannauj"]',state='attached');g.wait_for_timeout(900)
            assert g.locator('.im-svg .d path').count()==75
            g.locator('.im-kinds [data-g="0"]').click();g.locator('.im-list [data-k="kannauj"]').click();g.wait_for_selector('.im-pop[open]');assert 'Attar' in g.inner_text('.im-pop'); assert 'kannauj' in g.url
            g.evaluate("Object.defineProperty(navigator,'share',{value:undefined,configurable:true})");g.locator('.im-sh[data-p="0"]').click();g.wait_for_selector('.im-send .sv',timeout=9000);assert 'uttar-pradesh.html?d=kannauj' in g.evaluate("decodeURIComponent(document.querySelector('.im-send a').href)")
            assert g.evaluate("[...document.querySelectorAll('.im-pop button,.im-pop a')].every(x=>{const r=x.getBoundingClientRect();return !r.width||r.right<=innerWidth+1})")
            g.keyboard.press('Escape');g.wait_for_timeout(200);assert not g.query_selector('.im-pop[open]') and 'kannauj' not in g.url
            g.fill('.im-find input','makhana');g.wait_for_selector('.im-res button');assert 'Bihar' in g.inner_text('.im-res');g.keyboard.press('Enter');g.wait_for_selector('.im-pop[open]');g.keyboard.press('Escape')
            g.locator('.im-back').click();g.wait_for_timeout(800);g.locator('.im-any').click();g.wait_for_selector('.im-pop[open]',timeout=6000);g.keyboard.press('Escape')
            assert g.evaluate('document.documentElement.scrollWidth-innerWidth')<=0,(w,u); assert not er,er; c.close()
    c=b.new_context(viewport={'width':390,'height':800},service_workers='block');c.add_init_script("localStorage.setItem('z:lang','hi')")
    for u in('app/#/map/jammu-and-kashmir/muzaffarabad','boot/india/jammu-and-kashmir.html?d=muzaffarabad'):
        g=c.new_page();g.goto(R+u);g.wait_for_selector('.im-pop[open]',timeout=15000);t=g.inner_text('.im-pop');assert 'जम्मू और कश्मीर' in t and 'मुज़फ़्फ़राबाद' in t; g.close()
    # districts newer than the outline are found by name; Konaseema carries its whole name in the popup and its short one on the drawing; sugar never opens bamboo
    for u in('app/#/map','boot/india/'):
        c=b.new_context(viewport={'width':390,'height':800},service_workers='block');g=c.new_page();g.goto(R+u);g.wait_for_selector('[data-ready]',timeout=15000);assert 'made after 2022' in g.inner_text('#indiamap')
        for q,k,parent in(('Maihar','satna','Satna'),('Meluri','phek','Phek')):
            g.fill('.im-find input',q);g.wait_for_selector('.im-res button');g.keyboard.press('Enter');g.wait_for_selector('.im-pop[open]');t=g.inner_text('.im-pop');assert parent in t and f'{q} is now a district of its own' in t,t;g.keyboard.press('Escape')
        g.fill('.im-find input','Konaseema');g.wait_for_selector('.im-res button');g.keyboard.press('Enter');g.wait_for_selector('.im-pop[open]');assert g.inner_text('.im-pop h2')=='Dr. B.R. Ambedkar Konaseema' and 'konaseema' in g.url;assert g.evaluate('document.documentElement.scrollWidth-innerWidth')<=0
        g.keyboard.press('Escape');g.wait_for_timeout(900);l=g.evaluate("[...document.querySelectorAll('.im-svg .t text')].map(x=>x.textContent)");assert not any('Ambedkar' in x for x in l)
        for q in('Bikaneri','Cane Sugar'): g.fill('.im-find input',q);g.wait_for_selector('.im-res button');g.locator('.im-res button').first.click();g.wait_for_selector('.im-pop[open]');assert not g.query_selector('.im-pr li:has(b:text-is("%s")) a'%('Bikaneri Namkeen' if q=='Bikaneri' else q));g.keyboard.press('Escape')
        c.close()
print('map: ok')

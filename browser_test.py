"""Run with 'python browser_test.py' after pip install playwright pillow and playwright install chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import sys, subprocess, time, tempfile, contextlib

root=Path(__file__).resolve().parent
fixtures=root/'tests'
def exercise(page, target):
    external=[]
    page.on('request',lambda r:external.append(r.url[:90]) if r.url.startswith('http') and not r.url.startswith('http://127.0.0.1:') else None)
    page.on('dialog',lambda dialog:dialog.accept())
    page.goto(target)
    page.set_input_files('#file', fixtures/'ocr.jpg')
    page.wait_for_selector('#editor:visible',timeout=100000)
    assert 'GPS' in page.inner_text('#stats')
    labels=page.inner_text('#list')
    assert all(t in labels for t in ['Телефон','Электронная почта','QR'])
    assert 'Есть' in page.inner_text('#stats')
    for row in page.locator('.area').all():
        if 'Банковская карта' in row.inner_text():
            row.locator('input').uncheck()
    page.click('#manual')
    frame=page.locator('#marks').bounding_box()
    x,y,w,h=[frame[k] for k in ('x','y','width','height')]
    page.mouse.move(x+.08*w,y+.78*h);page.mouse.down()
    page.mouse.move(x+.30*w,y+.92*h,steps=6);page.mouse.up()
    assert 'Вручную' in page.inner_text('#list')
    for mode in ('pixel','blur','solid'):
        page.locator('.area select').last.select_option(mode)
    page.click('#compare')
    page.locator('#split').press('ArrowRight')
    assert page.locator('#split').input_value()=='51'
    with page.expect_download() as dl:page.click('#save')
    with Image.open(dl.value.path()) as out:
        assert out.size==(960,440) and not out.getexif()
        assert all(out.getpixel(pt)[:3]==(8,11,18) for pt in [(140,370),(740,150),(120,135)])
    page.click('#language');page.click('#theme')
    page.set_viewport_size(dict(width=360,height=800))
    page.wait_for_timeout(450)
    assert page.evaluate('document.documentElement.scrollWidth')<=360
    page.click('#close')
    page.set_input_files('#file',dict(name='broken.jpg',mimeType='image/jpeg',buffer=b'broken'))
    page.wait_for_selector('#error:visible')
    assert 'Cannot open' in page.inner_text('#error')
    page.click('#language')
    for name,key in [('face.jpg','Лицо'),('1.jpg','Автономер'),('layout1.jpg','Банковская карта'),('layout2.jpg','Документ'),('layout3.jpg','Адресная табличка')]:
        page.set_input_files('#file', fixtures/name)
        page.wait_for_function("n=>document.querySelector('#name').textContent===n&&!document.querySelector('#editor').hidden",arg=name,timeout=90000)
        assert key in page.inner_text('#list'),name
        print(name,page.locator('.area small').all_inner_texts(),flush=True)
        if name.startswith('layout'):assert page.locator('select').first.input_value()=='solid'
    assert not external,external
    print('PASS',target)

if __name__=='__main__':
    with subprocess.Popen([sys.executable,str(root/'server.py'),'--serve']) as server:
        try:
            time.sleep(.8)
            assert server.poll() is None
            with sync_playwright() as pw:
                browser=pw.chromium.launch()
                exercise(browser.new_page(), 'http://127.0.0.1:8765/')
                browser.close()
        finally:server.terminate()

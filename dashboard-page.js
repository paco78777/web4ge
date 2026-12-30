// ---------- What is on the dashboard ----------
// Edit the dashboard here. dashboard.html shows it, and index.html also opens it without loading a new page (slide.js).
const DASHBOARD = `
<div class="welcome" id="welcome" aria-hidden="true"><p id="hi"></p></div>
<header><a class="logo" href="index.html" aria-label="Web4ge, home"><svg viewBox="50 56 390 390" aria-hidden="true"><path d="M310.2 439.1C316.5 436.1 322.7 425.7 327.4 410.1C327.8 408.9 328.3 407.3 328.5 406.5C329.0 405.1 329.5 403.1 330.5 399.8C331.1 397.5 331.8 395.3 332.5 393.0C333.1 391.0 334.8 385.3 334.9 384.6C335.0 384.4 335.2 383.4 335.5 382.6C336.6 378.9 340.7 364.3 341.0 363.3C341.1 362.8 341.6 361.1 342.0 359.5C342.4 357.9 343.0 356.0 343.2 355.2C343.4 354.5 343.8 353.1 344.0 352.1C345.7 346.1 347.4 339.8 347.9 337.8C348.1 337.0 348.5 335.2 348.9 333.9C349.3 332.5 349.7 330.8 349.9 330.0C350.2 328.6 351.4 324.0 352.8 318.4C353.2 316.7 353.7 314.6 353.9 313.6C354.1 312.7 354.4 311.3 354.6 310.6C354.8 309.9 355.1 308.9 355.2 308.2C355.4 307.6 355.6 306.6 355.7 306.0C355.9 305.4 356.2 303.9 356.5 302.8C356.8 301.6 357.2 299.7 357.5 298.5C358.3 294.8 358.9 292.2 359.5 289.6C359.8 288.2 360.3 286.3 360.5 285.2C360.8 284.2 361.3 282.2 361.6 280.9C362.4 277.7 364.4 269.9 365.0 267.6C365.3 266.7 365.7 265.2 365.9 264.4C366.1 263.6 366.4 262.4 366.6 261.9C366.8 261.3 367.2 260.0 367.5 258.9C368.2 256.3 368.9 253.7 369.5 251.9C369.8 251.1 370.2 249.5 370.5 248.5C370.8 247.5 371.2 246.2 371.4 245.6C371.6 245.1 372.0 243.6 372.4 242.4C374.3 236.1 376.2 230.0 378.4 223.2C379.2 221.0 379.9 218.8 380.0 218.4C380.1 218.0 381.0 215.5 381.9 212.9C382.8 210.3 384.0 206.9 384.5 205.4C387.5 196.7 391.0 188.0 397.0 174.1C398.6 170.4 400.9 165.1 402.6 160.9C406.7 151.2 408.8 147.7 413.1 143.4C416.0 140.4 416.8 139.8 423.0 135.9C433.2 129.3 435.2 124.1 434.0 107.4C433.7 104.0 433.5 102.9 432.4 99.5C430.4 93.2 421.5 81.7 415.6 77.8C413.6 76.4 402.0 70.6 400.0 69.9C370.1 59.3 347.4 62.6 340.9 78.4C337.4 87.0 339.9 94.6 350.3 107.1C357.7 115.9 360.0 120.6 362.4 130.9C363.9 137.3 363.0 147.7 359.5 166.8C358.8 170.6 357.2 177.6 356.5 180.5C354.7 187.2 353.9 190.2 353.0 193.1C352.7 194.1 352.3 195.4 352.1 196.0C352.0 196.6 351.3 198.6 350.6 200.4C349.0 205.1 348.6 206.0 348.0 207.5C347.7 208.3 347.3 209.3 347.1 209.9C346.8 210.7 345.0 214.6 342.1 221.0C338.6 228.6 334.0 226.3 329.5 214.6C328.8 212.7 328.0 211.4 323.5 204.3C319.7 198.5 312.6 184.2 309.3 175.9C308.1 172.9 306.3 167.5 305.9 165.6C305.7 164.8 305.3 163.3 305.0 162.4C304.5 160.8 303.7 157.8 302.9 154.6C302.7 153.9 302.2 152.3 301.9 151.0C298.0 137.1 301.3 127.5 312.9 118.7C323.5 110.7 325.6 97.1 317.9 87.1C305.6 71.3 279.4 61.0 251.1 61.0C209.7 61.1 178.2 82.5 186.9 104.8C189.3 110.9 194.9 117.4 205.5 126.1C228.1 144.8 231.5 155.0 224.2 181.6C223.6 183.7 223.4 184.4 222.0 188.1C216.7 202.9 205.7 211.8 195.7 209.3C180.8 205.6 168.9 187.8 165.6 164.2C164.9 159.8 164.9 140.8 165.6 133.1C167.6 109.2 167.2 100.7 163.9 91.6C158.9 78.0 140.1 67.3 119.1 66.0C114.8 65.7 105.3 65.9 103.0 66.3C102.3 66.4 100.3 66.7 98.8 67.0C96.2 67.4 94.5 67.8 89.6 69.1C76.7 72.6 63.1 82.5 58.4 92.0C53.8 101.1 54.2 113.9 59.4 124.9C61.6 129.7 64.0 132.8 72.7 142.4C84.6 155.3 92.9 170.6 96.5 186.0C97.5 190.5 99.5 203.5 100.1 210.4C100.2 211.2 100.4 213.1 100.6 214.5C100.9 215.9 101.2 218.6 101.5 220.4C102.4 226.1 103.3 232.1 103.5 233.4C103.7 234.2 103.9 235.8 104.1 237.1C105.3 245.1 107.3 255.4 108.4 259.9C108.6 260.7 109.0 262.1 109.1 262.9C109.3 263.7 109.7 265.4 110.1 266.8C110.4 268.1 111.0 270.2 111.4 271.6C112.0 274.0 112.4 275.4 113.5 279.4C121.8 307.5 131.6 322.1 145.5 327.1C155.2 330.7 168.3 329.8 177.2 325.1C180.2 323.6 188.6 315.1 192.9 309.4C194.1 307.7 195.9 304.8 201.2 295.6C210.9 279.1 212.5 276.2 215.2 271.0C216.6 268.2 219.0 263.6 220.4 260.8C226.1 249.6 229.4 244.7 233.7 240.9C240.6 234.7 244.3 234.8 248.6 241.3C251.1 245.2 251.7 246.1 253.1 248.9C255.7 254.1 256.3 256.4 258.5 269.5C258.8 271.2 259.2 273.6 259.5 274.8C259.9 276.8 260.7 283.1 261.2 289.5C261.6 293.5 262.5 301.3 262.6 302.0C262.7 302.4 262.9 304.1 263.1 306.0C263.6 310.8 264.0 313.4 264.4 316.9C264.6 318.5 264.9 321.3 265.0 323.0C265.1 324.7 265.4 328.7 265.6 331.9C265.8 335.0 266.2 339.9 266.5 342.8C266.8 345.6 267.1 348.7 267.1 349.6C267.2 350.6 267.4 352.0 267.5 352.8C267.6 353.5 267.9 355.2 268.0 356.5C268.2 358.7 268.4 360.1 269.4 366.1C270.4 372.8 271.1 376.3 271.6 379.0C273.1 386.0 273.2 386.5 274.5 391.5C276.2 398.1 278.6 405.8 280.5 410.8C281.1 412.2 281.8 413.9 282.0 414.6C289.2 432.4 301.6 443.2 310.2 439.1Z"/></svg>Web4ge</a></header>
<button class="burger" id="burger" aria-controls="webs" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg><span class="say" data-t>Your websites</span></button>
<div class="shade" id="shade"></div>
<button class="fold" id="fold" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v14H4zM9.500 5v14"/></svg><span class="say" data-t>Hide or show the side bar</span></button>
<!-- The question before a website is deleted -->
<dialog class="ask" id="ask" aria-labelledby="askTitle" aria-describedby="askMore"><h2 id="askTitle"></h2><p id="askMore"></p><div class="two_"><button type="button" id="askNo" data-t>Cancel</button><button type="button" class="red" id="askYes" data-t>Delete</button></div></dialog>
<!-- The side: the websites already started. A click unfolds one: see it, edit it, its dashboard -->
<nav class="webs" id="webs"><button class="new" id="new"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span data-t>New website</span></button><button class="new" id="domGo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg><span data-t>Domain name</span></button><h2 data-t>Your websites</h2><ul id="sites"></ul></nav>
<main id="main">
  <!-- Step 1: the + button -->
  <section class="step hello" data-step="add">
    <h1><button class="add" id="add"><span class="plus" aria-hidden="true"></span><span data-t>Create your website</span></button></h1>
  </section>

  <!-- Step 2: the three ways to build -->
  <section class="step choices" data-step="ways" hidden>
    <button type="button" class="back" data-go="add"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span class="say" data-t>Back</span></button>
    <h1 tabindex="-1" data-t>How do you want to build your website?</h1>
    <div class="three">
      <button class="choice" data-way="drag"><img src="media/ways/custom.webp?7" width="1080" height="720" alt=""><b data-t>Custom</b><span data-t>Build it your way, block by block.</span></button>
      <button class="choice" data-way="template"><img src="media/ways/templates.webp?5" width="1080" height="720" alt=""><b data-t>Choose a template</b><span data-t>Start from a finished design.</span></button>
      <button class="choice" data-way="code"><img src="media/ways/code.webp?9" width="1080" height="720" alt=""><b data-t>Use code</b><span data-t>Write it yourself.</span></button>
    </div>
  </section>

  <!-- Step 3: the templates, side by side. A click puts the chosen one on the side and opens its example store -->
  <section class="step gallery" id="gallery" data-step="templates" hidden>
    <button type="button" class="back" id="shelfBack"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span class="say" data-t>Back</span></button>
    <h1 tabindex="-1" data-t>Choose a template</h1>
    <div class="shelf" id="shelf">
      <button class="design" data-design="runway"><span class="shot"><img src="media/templates/runway.webp?4" width="1280" height="800" alt=""></span><b data-t>Template 1</b><span data-t>Fashion runway</span></button>
      <button class="design" data-design="meuble"><span class="shot"><img src="media/templates/meuble.webp" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 2</b><span data-t>Sofas_</span></button>
      <button class="design" data-design="farm"><span class="shot"><img src="media/templates/farm.webp?2" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 3</b><span data-t>Olive oil and honey</span></button>
      <button class="design" data-design="manga"><span class="shot"><img src="media/templates/manga.webp?3" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 4</b><span data-t>Manga</span></button>
      <button class="design" data-design="alps"><span class="shot"><img src="media/templates/alps.webp?1" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 5</b><span data-t>Hiking and camping</span></button>
      <button class="design" data-design="belt"><span class="shot"><img src="media/templates/belt.webp" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 6</b><span data-t>Belts</span></button>
      <button class="design" data-design="homme"><span class="shot"><img src="media/templates/homme.webp" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 7</b><span data-t>Perfumes for men</span></button>
      <button class="design" data-design="moon"><span class="shot"><img src="media/templates/moon.webp?1" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 8</b><span data-t>Bedding and sleep</span></button>
      <button class="design" data-design="posy"><span class="shot"><img src="media/templates/posy.webp?1" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 9</b><span data-t>Flower bouquets</span></button>
      <button class="design" data-design="pets"><span class="shot"><img src="media/templates/pets.webp?2" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 10</b><span data-t>Pet food</span></button>
      <button class="design" data-design="mobil"><span class="shot"><img src="media/templates/mobil.webp?2" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 11</b><span data-t>Phones</span></button>
      <button class="design" data-design="badhabit"><span class="shot"><img src="media/templates/badhabit.webp?4" width="1280" height="800" alt=""></span><b data-t>Template 12</b><span data-t>Clothes</span></button>
      <button class="design" data-design="rekto"><span class="shot"><img src="media/templates/rekto.webp?1" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 13</b><span data-t>Chairs</span></button>
      <button class="design" data-design="gym"><span class="shot"><img src="media/templates/gym.webp?3" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 14</b><span data-t>Gym equipment</span></button>
      <button class="design" data-design="shades"><span class="shot"><img src="media/templates/shades.webp" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 15</b><span data-t>Sunglasses</span></button>
      <button class="design" data-design="skin"><span class="shot"><img src="media/templates/skin.webp?2" width="1280" height="800" alt=""></span><b data-t>Template 16</b><span data-t>Skincare</span></button>
      <button class="design" data-design="food"><span class="shot"><img src="media/templates/food.webp?4" width="1280" height="800" alt=""></span><b data-t>Template 17</b><span data-t>Food</span></button>
      <button class="design" data-design="clay"><span class="shot"><img src="media/templates/clay.webp" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 18</b><span data-t>Ceramics</span></button>
      <button class="design" data-design="museum"><span class="shot"><img src="media/templates/museum.webp?2" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 19</b><span data-t>Pet food, museum style</span></button>
      <button class="design" data-design="street"><span class="shot"><img src="media/templates/street.webp" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 20</b><span data-t>Streetwear</span></button>
      <button class="design" data-design="tape"><span class="shot"><img src="media/templates/tape.webp?4" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 21</b><span data-t>Old books</span></button>
      <button class="design" data-design="femme"><span class="shot"><img src="media/templates/femme.webp" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 22</b><span data-t>Perfumes for women</span></button>
      <button class="design" data-design="trip"><span class="shot"><img src="media/templates/trip.webp?2" width="1280" height="800" alt=""></span><b data-t>Template 23</b><span data-t>Souvenirs and cameras</span></button>
      <button class="design" data-design="house"><span class="shot"><img src="media/templates/house.webp?2" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 24</b><span data-t>Things for the house</span></button>
      <button class="design" data-design="leather"><span class="shot"><img src="media/templates/leather.webp?12" width="1280" height="800" alt=""></span><b data-t>Template 25</b><span data-t>Leather goods</span></button>
      <button class="design" data-design="sencha"><span class="shot"><img src="media/templates/sencha.webp?2" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 26</b><span data-t>Japanese tea</span></button>
      <button class="design" data-design="tech"><span class="shot"><img src="media/templates/tech.webp?1" width="1280" height="800" alt=""></span><b data-t>Template 27</b><span data-t>Tech</span></button>
      <button class="design" data-design="sunny"><span class="shot"><img src="media/templates/sunny.webp?2" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 28</b><span data-t>Sunscreen</span></button>
      <button class="design" data-design="loft"><span class="shot"><img src="media/templates/loft.webp?12" width="1280" height="800" alt=""></span><b data-t>Template 29</b><span data-t>Fashion</span></button>
      <button class="design" data-design="sport"><span class="shot"><img src="media/templates/sport.webp?12" width="1280" height="800" alt=""></span><b data-t>Template 30</b><span data-t>Sport</span></button>
      <button class="design" data-design="cafe"><span class="shot"><img src="media/templates/cafe.webp?12" width="1280" height="800" alt=""></span><b data-t>Template 31</b><span data-t>Café and pastry</span></button>
      <button class="design" data-design="tapis"><span class="shot"><img src="media/templates/tapis.webp" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 32</b><span data-t>Rugs by the metre</span></button>
      <button class="design" data-design="winter"><span class="shot"><img src="media/templates/winter.webp?12" width="1280" height="800" alt=""></span><b data-t>Template 33</b><span data-t>Winter wear</span></button>
      <button class="design" data-design="ordi"><span class="shot"><img src="media/templates/ordi.webp" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 34</b><span data-t>Computers</span></button>
      <button class="design" data-design="paper"><span class="shot"><img src="media/templates/paper.webp" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 35</b><span data-t>Paper and letters</span></button>
      <button class="design" data-design="fruit"><span class="shot"><img src="media/templates/fruit.webp" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 36</b><span data-t>Fresh fruit</span></button>
      <button class="design" data-design="nawa"><span class="shot"><img src="media/templates/nawa.webp?1" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 37</b><span data-t>Women’s clothes</span></button>
      <button class="design" data-design="bougie"><span class="shot"><img src="media/templates/bougie.webp" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 38</b><span data-t>Candles</span></button>
      <button class="design" data-design="bloom"><span class="shot"><img src="media/templates/bloom.webp?1" width="1280" height="800" alt="" loading="lazy"></span><b data-t>Template 39</b><span data-t>Flowers</span></button>
      <button class="design" data-design="jewel"><span class="shot"><img src="media/templates/jewel.webp?1" width="1280" height="800" alt=""></span><b data-t>Template 40</b><span data-t>Jewelry</span></button>
    </div>
    <button class="btn use" id="use" data-t>Use this template</button>
    <div class="store" id="store"></div>
  </section>

  <!-- Step 4: the website name -->
  <form class="step titling" id="naming" data-step="name" novalidate hidden>
    <button type="button" class="back" id="nameBack"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span class="say" data-t>Back</span></button>
    <h1><label for="siteName" data-t>What’s your website name?</label></h1>
    <input id="siteName" type="text" maxlength="30" autocomplete="off" spellcheck="false" aria-describedby="nameError">
    <p class="error" id="nameError" role="alert"></p>
    <button class="btn" data-t>Continue</button>
  </form>

  <!-- Code: not built yet -->
  <section class="step naming" data-step="later" hidden>
    <button type="button" class="back" data-go="name"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span class="say" data-t>Back</span></button>
    <h1 tabindex="-1" id="laterTitle"></h1>
    <p data-t>It’s next on the list.</p>
  </section>

  <!-- One website: itself, or its dashboard -->
  <section class="step dom" data-step="domain" hidden>
    <h1 tabindex="-1" data-t>Find your domain name</h1>
    <p class="dsay" data-t>Write a name, and see at once if it is free.</p>
    <form id="domForm" novalidate><input id="domIn" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="100"><button class="wb go_" type="submit"><span data-t>Search_</span></button><i class="dline"></i></form>
    <p class="wbad" id="domBad" role="alert"></p>
    <div id="domOut" aria-live="polite"></div>
  </section>
  <section class="step web" data-step="web" hidden>
    <div class="top"><h1 tabindex="-1" id="webName"></h1><nav class="wnav" id="webNav"></nav></div>
    <div class="screen" id="screen"></div>
    <div class="board" id="board" hidden></div>
  </section>

</main>
<!-- The settings and the profile are popups -->
<dialog class="panel" id="panel-settings" aria-labelledby="setTitle"><header><h1 id="setTitle" data-t>Settings</h1><button type="button" class="shut_" data-close><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg><span class="say" data-t>Close</span></button></header><div class="pbody settings">
    <h2 data-t>General</h2>
    <div class="set_"><span><b data-t>Theme</b></span><div class="trio_"><button type="button" data-look="system"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H4zM9 20h6M12 16v4"/></svg><span class="say" data-t>Same as the computer</span></button><button type="button" data-look="light"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/></svg><span class="say" data-t>Light</span></button><button type="button" data-look="dark"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/></svg><span class="say" data-t>Dark</span></button></div></div>
    <div class="set_"><label for="p-font"><b data-t>Font</b></label><span class="pick"><select id="p-font" data-pref="font"><option value="arial" data-t>Arial</option><option value="system" data-t>System</option><option value="round" data-t>Rounded</option><option value="serif" data-t>Serif</option></select><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></span></div>
    <div class="set_"><label for="p-start"><b data-t>When Web4ge opens</b></label><span class="pick"><select id="p-start" data-pref="start"><option value="plus" data-t>New website page</option><option value="last" data-t>My last website</option></select><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></span></div>
    <h2 data-t>Editor</h2>
    <div class="set_"><label for="p-cut"><b data-t>Remove the background of photos</b><small data-t>The cut-out is made on this computer. Your photos are not sent anywhere.</small></label><span class="pick"><select id="p-cut" data-pref="cut"><option value="white" data-t>White backgrounds</option><option value="all" data-t>All backgrounds</option><option value="never" data-t>Never</option></select><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></span></div>
    <div class="set_"><label for="p-view"><b data-t>Preview on</b></label><span class="pick"><select id="p-view" data-pref="view"><option value="computer" data-t>Computer</option><option value="phone" data-t>Phone</option></select><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></span></div>
    <div class="set_"><span id="s-snap"><b data-t>Alignment lines</b><small data-t>What you move sticks to the edges and middles of the rest.</small></span><button type="button" class="switch" role="switch" data-pref="snap" aria-labelledby="s-snap"></button></div>
    <h2 data-t>Comfort</h2>
    <div class="set_"><span id="s-motion"><b data-t>Animations</b></span><button type="button" class="switch" role="switch" data-pref="motion" aria-labelledby="s-motion"></button></div><div class="set_"><span id="s-contrast"><b data-t>More contrast</b><small data-t>Darker texts and clearer lines.</small></span><button type="button" class="switch" role="switch" data-pref="contrast" aria-labelledby="s-contrast"></button></div><div class="set_"><span id="s-ask"><b data-t>Ask before deleting a website</b></span><button type="button" class="switch" role="switch" data-pref="ask" aria-labelledby="s-ask"></button></div>
    <h2 data-t>Your data</h2>
    <div class="set_"><span><b data-t>Save a copy of my websites</b><small data-t>Your websites are only in this browser. A copy protects them.</small></span><button type="button" class="act" id="copyOut" data-t>Save a copy</button></div>
    <div class="set_"><span><b data-t>Bring back a copy</b><small data-t>The websites of the copy are added to yours.</small></span><button type="button" class="act" id="copyIn" data-t>Choose the file</button><input type="file" id="copyFile" accept=".web4ge,.webforge,application/json" hidden></div>
    <p class="told_" id="copyNote" role="status"></p>
</div></dialog>
<dialog class="panel small_" id="panel-profiles" aria-labelledby="proTitle"><header><h1 id="proTitle" data-t>Profile</h1><button type="button" class="shut_" data-close><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg><span class="say" data-t>Close</span></button></header><div class="pbody">
    <div class="mine_"><button type="button" class="bigface" id="facePick"><span id="bigFace"></span><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.500-2.500h7L17 8h3v11H4zM12 10.500a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/></svg></i><span class="say" data-t>Change the photo</span></button><input type="file" id="faceFile" accept="image/*" hidden>
      <div><label class="say" for="setPerson" data-t>Your name</label><input id="setPerson" type="text" maxlength="30" autocomplete="off"><p id="faceMore"></p></div></div>
    <div class="hues" id="hues" role="group"></div>
    <h2 data-t>All profiles</h2><p class="under_" data-t>Each profile has its own websites.</p>
    <ul class="people" id="people"></ul>
    <form id="newForm" novalidate><input id="newPerson" type="text" maxlength="30" autocomplete="off" aria-describedby="newError"><button class="act" data-t>Add</button></form><p class="error" id="newError" role="alert"></p>
</div></dialog>
<footer>
  <div class="account">
    <div class="options" id="options" hidden><button type="button" data-panel="settings"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5"/></svg><span data-t>Settings</span></button><button type="button" data-panel="profiles"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h14l-4-4M20 16H6l4 4"/></svg><span data-t>Profile</span></button><button type="button" class="out_" id="logOut" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4H5v16h9M10 12h11M17 8l4 4-4 4"/></svg><span data-t>Log out</span></button><div class="tongue"><button type="button" id="tongue" aria-expanded="false" aria-controls="tongues"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/></svg><span data-t>Language</span><small id="tongueNow"></small><svg class="chev_" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><div class="tongues" id="tongues"><div><button type="button" data-lang="fr" lang="fr">Français</button><button type="button" data-lang="ar" lang="ar">العربية</button><button type="button" data-lang="en" lang="en">English</button></div></div></div></div>
    <button class="me" id="me" aria-expanded="false" aria-controls="options"><span class="facebox" id="meFace"></span><span class="who_"><bdi id="meName"></bdi><small id="meMore"></small></span><svg class="tip_" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg></button>
  </div>
</footer>
`;

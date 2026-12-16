// Drawing coordinates are in an 800-unit square. Each petal has its own
// fold, light direction and falloff. Only the finished bloom is composited.
export function randomSource(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export function ramp(g, colors) {
  const stops = colors.split(" ");
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), "#" + s));
  return g;
}
export function paintRose(ctx) {
  const random = randomSource(3167);
  const linear = (x, y, X, Y, stops) =>
    ramp(ctx.createLinearGradient(x, y, X, Y), stops);
  const radial = (x, y, r, stops) =>
    ramp(ctx.createRadialGradient(x, y, 0, x, y, r), stops);
  function fill(d, color) {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(d));
  }
  function line(d, color, width = 1) {
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke(new Path2D(d));
  }
  function leaf(x, y, angle, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(s, 1.45 * s);
    const shape = new Path2D(
      "M-12 5 C-1 -95 164 -73 246 0 C125 66 119 96 -12 5",
    );
    ctx.clip(shape);
    ctx.fillStyle = linear(0, -70, 0, 46, "0b1504 2d3505 1f2806 4b520c 1a2107");
    ctx.fillRect(-20, -100, 275, 200);
    fill(
      "M0 0 Q125 24 246 0 Q128 65 7 61Z",
      linear(61, 5, 195, 43, "1e2706 969e83 162604"),
    );
    line("M0 0 Q125 24 246 0", "#79783d", 1.8);
    for (let i = 0; i < 150; i++) {
      const t = random(),
        v = i % 2 ? 1 : -1;
      line(
        "M" +
          198 * t +
          " " +
          44 * t * (1 - t) +
          " q45 " +
          6 * v +
          " 79 " +
          56 * v,
        i % 7 ? "#bfbc911d" : "#00080066",
        random() * 1.3,
      );
    }
    ctx.fillStyle = linear(0, 0, 182, 10, "000300ed 02080277 02080200");
    ctx.fillRect(-20, -100, 260, 200);
    ctx.restore();
  }
  leaf(218, 558, 3.43, 0.86);
  leaf(245, 580, 2.62, 0.94);
  leaf(216, 604, 1.15, 0.85);
  leaf(300, 598, 2.62, 1.21);

  const outer =
    "M121 167 C134 88 166 78 208 51 C230 34 253 35 275 14 Q282 4 300 14 C326 22 310 0 382 23 Q393 21 401 12 C424 21 453 17 482 47 C504 44 536 40 556 67 Q582 66 602 97 C699 109 669 151 705 190 Q724 203 706 221 C754 248 759 272 760 304 C784 338 794 354 781 379 C803 416 771 469 727 490 Q774 573 766 590 Q741 638 710 636 Q703 684 645 689 Q656 739 527 764 Q514 786 431 763 Q342 748 315 742 Q277 715 279 663 Q174 642 171 564 Q124 555 122 500 C55 469 25 442 17 344 Q12 317 33 296 C-3 259 38 151 121 167Z";
  fill(outer, radial(377, 373, 399, "470605 6a0c0e 6e1312 933330 de797f"));
  // Broad guard petals, back to front.
  const guard = "ffbcbf f28391 c6525e 93302f 641010";
  const blush = "ffbdd0 ff8498 f56574 c12a31 740909";
  const curl = "ffb1a9 ff756d ed433b b41915 740401";
  const heart = "ff8776 e53c2c ac160f 600300";
  const frost = "fff0eb ffc1c3 fc8697 f96471";
  function petal(d, x, y, u, v, colors = guard, edge = 0) {
    const path = new Path2D(d);
    ctx.fillStyle = linear(x, y, u, v, colors);
    ctx.fill(path);
    if (edge) {
      ctx.save();
      ctx.clip(path);
      ctx.strokeStyle = linear(
        x,
        y,
        u,
        v,
        "ffedeed5 ffd5d818 ff938000 75100900",
      );
      ctx.lineWidth = edge * 1.3;
      ctx.stroke(path);
      ctx.restore();
    }
  }
  petal(
    "M117 249 C110 124 152 78 201 56 C220 34 240 44 272 17 Q280 2 300 14 C320 24 310 0 392 21 L381 208Z",
    142,
    85,
    317,
    221,
    "ff9fa5 ce5b63 e97980 e9767e 962722",
  );
  petal(
    "M211 86 Q235 32 271 23 Q283 9 292 11 Q345 94 291 184Z",
    300,
    35,
    233,
    60,
    "ffa0ab ae3137a8 ff868baa a1303d00",
  );
  petal(
    "M303 134 C323 80 317 40 373 24 Q393 21 401 12 C424 21 453 17 486 50 Q516 104 528 150Z",
    416,
    15,
    392,
    141,
    "ffc4c1 ff7482 dd3c45 9f1718",
    2,
  );
  petal(
    "M441 92 Q457 41 480 48 C519 36 562 59 554 70 Q580 54 608 103 Q672 90 685 148 Q688 171 712 196 Q729 203 690 243 L461 170Z",
    592,
    68,
    543,
    209,
    guard,
    3,
  );
  petal(
    "M602 146 C673 160 666 198 704 219 Q773 254 759 305 Q800 355 775 388 L621 393Z",
    768,
    277,
    660,
    336,
    guard,
    2,
  );
  petal(
    "M120 502 C38 463 18 419 17 335 Q17 307 33 296 C-3 268 29 204 53 184 Q78 153 123 170 Q222 272 196 445Z",
    34,
    221,
    182,
    315,
    "ffa8b5 c65f68 963735 6c1718",
    3,
  );
  petal(
    "M17 344 Q6 290 72 294 Q169 264 203 420 Q174 506 125 501 Q30 462 17 344",
    40,
    308,
    131,
    462,
    "ffb3bc b5585d 933134 77302c",
    1,
  );
  petal(
    "M278 627 Q267 725 338 745 Q362 754 392 757 Q415 783 431 762 Q496 790 529 763 C591 783 600 738 639 723 Q682 683 557 575Z",
    444,
    783,
    437,
    633,
    "f08495 bc5d60 a7484d 6d1b15",
  );
  petal(
    "M414 606 C480 673 505 719 620 695 C655 690 702 688 710 634 Q740 642 747 607 Q790 587 748 553 C762 519 691 525 723 474 L503 507Z",
    740,
    527,
    579,
    673,
    "ffacbb e08291 ad3d43 922126 bd484c c35b62 d97478",
  );
  petal(
    "M173 564 Q158 654 271 665 Q337 644 417 605 L322 362Z",
    182,
    624,
    298,
    544,
    "ac4c4d 8d302b 5f170f",
  );
  petal(
    "M128 532 C99 435 115 359 203 328 Q329 378 432 610 Q386 695 261 652 Q218 621 229 558 Q159 581 128 532",
    160,
    545,
    302,
    460,
    "d36874 ff92a0 c4535d 831b16 5b0d0b",
    1,
  );
  petal(
    "M231 562 Q289 422 367 527 L467 599 Q403 705 258 643 Q215 620 231 562",
    236,
    626,
    355,
    558,
    "c36162 af4044 801b15 59100a",
  );
  petal(
    "M342 498 C467 500 597 363 733 356 C821 382 783 460 730 486 Q675 502 634 548 Q565 639 420 580Z",
    748,
    458,
    604,
    525,
    "ffabb7 d9747a ad3139 7d1817 d65761 982926",
  );
  petal(
    "M435 558 Q591 543 635 463 Q679 378 755 383 L782 391 C804 446 753 486 716 491 Q696 518 635 508 C571 551 545 553 435 558",
    775,
    422,
    671,
    378,
    "ffb4bd ff8a9f e75669 b6353f 962022",
    1,
  );
  ctx.save();
  ctx.clip(new Path2D(outer));
  // The loose left edge turns back over the lower petals.
  petal(
    "M124 357 C100 261 178 182 208 200 Q241 254 250 436 C180 392 151 403 124 357",
    130,
    318,
    222,
    301,
    "ffb4c1 fc8898 d9535b b03836 963833",
    3,
  );
  petal(
    "M134 304 C142 393 219 344 258 459 Q257 389 204 346 Q161 309 134 304",
    192,
    392,
    233,
    354,
    "ffb1bd ff94a5 d7505c00",
  );
  petal(
    "M181 257 Q192 182 213 166 Q194 157 205 150 Q216 113 238 119 Q274 77 339 91 L377 220 Q283 354 220 392 Q180 359 181 257",
    210,
    143,
    305,
    214,
    "ffacb5 e86e76 ce414e af2f2f 5d0e0b",
    3,
  );
  petal(
    "M226 202 Q250 171 246 237 Q260 299 282 446 Q254 483 223 404 Q173 289 226 251Z",
    199,
    273,
    260,
    268,
    "e37178 b33c3b 861616 861612",
    2,
  );
  petal(
    "M234 398 Q276 485 358 535 C405 559 470 594 550 569 Q513 674 410 635 C282 612 252 499 234 398",
    322,
    590,
    424,
    488,
    "d56571 a93e47 de636b af3534 952020",
  );
  petal(
    "M248 439 Q264 422 313 490 C361 551 384 588 480 609 Q543 611 460 650 C421 624 425 656 392 599 C303 596 250 461 248 439",
    311,
    584,
    395,
    500,
    "ffd0cc f98e9d c75359 8a2522 690401",
    1,
  );
  petal(
    "M340 497 Q428 487 497 520 Q556 563 618 522 Q645 577 567 588 C550 573 521 620 442 578 Q379 573 340 497",
    531,
    596,
    481,
    520,
    "d66171 ae3134 750806 610706",
  );
  petal(
    "M329 498 Q405 490 427 526 C469 565 527 535 564 559 Q580 570 579 590 C553 538 571 622 464 574 Q433 563 420 536 Q407 504 329 498Z",
    459,
    573,
    482,
    531,
    "ffb8bc f78b9e c42036 bc3c3e",
    3,
  );
  ctx.restore();
  // Bowl of the rose. Dark pockets sit under thin translucent rolled rims.
  petal(
    "M245 329 Q201 248 287 160 Q353 63 391 84 Q423 60 441 70 Q454 34 505 54 Q537 82 554 68 Q614 93 618 148 C663 248 631 409 550 470 L302 423Z",
    412,
    69,
    450,
    218,
    blush,
    3,
  );
  petal(
    "M526 473 C657 467 629 206 675 221 Q739 267 730 298 Q750 335 728 369 Q728 411 701 415 Q709 457 632 479 Q544 527 425 549Z",
    734,
    339,
    614,
    318,
    blush,
    4,
  );
  petal(
    "M449 469 Q596 383 622 160 Q690 199 677 241 Q744 300 680 390 C668 454 605 514 452 519Z",
    697,
    286,
    604,
    271,
    blush,
    3,
  );
  petal(
    "M239 325 C248 200 323 184 331 132 C338 96 379 89 408 67 Q462 79 472 102 C559 83 646 166 660 234 L584 479 Q406 565 239 325",
    293,
    161,
    413,
    281,
    "ff9c9f f14e4c aa1c1c 660001 3d0000",
    2,
  );
  petal(
    "M247 301 Q259 253 322 149 L289 225 Q323 160 369 122 L332 282Z",
    299,
    178,
    339,
    209,
    heart,
    2,
  );
  petal(
    "M330 232 Q306 135 402 115 Q436 84 473 83 Q546 97 563 180 L430 321Z",
    409,
    93,
    451,
    215,
    curl,
    2,
  );
  petal(
    "M360 179 Q431 46 486 89 C546 105 559 139 565 181 Q522 161 460 245 Q446 134 413 112Z",
    478,
    81,
    440,
    189,
    "ff9a9c f35c5b cc292b 910805 580100",
    2,
  );
  petal(
    "M418 157 C439 86 495 91 531 159 Q538 185 511 179 Q462 212 458 274 L390 278Z",
    516,
    132,
    432,
    159,
    heart,
    1,
  );
  petal(
    "M382 177 Q394 113 415 115 L436 129 Q447 90 481 123 Q521 179 481 193 Q450 227 452 258 L387 308Z",
    470,
    105,
    418,
    211,
    "ff7972 c52824 9b0b0a 460001",
    2,
  );
  petal(
    "M452 256 Q457 221 516 175 Q545 177 508 199 Q479 216 467 257Z",
    471,
    219,
    483,
    230,
    "ffa7a6 ff544a 8b1009",
    2,
  );
  petal(
    "M244 221 C249 242 270 231 275 282 L283 377 Q234 337 238 286 Q232 262 244 221",
    241,
    229,
    253,
    327,
    curl,
    3,
  );
  petal(
    "M277 354 C250 244 305 225 326 178 Q298 154 352 151 Q382 108 412 151 Q448 100 475 134 Q429 253 488 320 L323 392Z",
    359,
    142,
    396,
    218,
    "ffacb4 fe7768 c62b20 8e0802 560001",
    2,
  );
  petal(
    "M334 173 C376 173 393 125 403 148 Q370 166 343 263 L304 293 L321 228Z",
    316,
    171,
    362,
    212,
    heart,
    1,
  );
  petal(
    "M278 355 Q260 254 312 238 Q264 210 333 201 Q341 214 305 245 Q323 249 278 355",
    284,
    234,
    326,
    252,
    curl,
    2,
  );
  petal(
    "M377 246 C359 161 433 161 453 128 C445 108 468 130 455 151 Q420 196 419 303Z",
    377,
    195,
    418,
    218,
    "ff8c7b d84941 8e0601 5c0200",
    2,
  );
  petal(
    "M377 220 Q428 179 456 140 Q429 182 400 228 L382 270Z",
    405,
    185,
    433,
    206,
    heart,
    1,
  );
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.translate(i * 11, 3 * i);
    petal(
      "M393 299 C384 237 430 219 415 174 C450 243 405 249 432 297Z",
      405,
      229,
      430,
      235,
      "fa5740 aa1e10 630101 440000",
      1,
    );
    ctx.restore();
  }
  petal(
    "M450 327 Q451 220 533 202 Q551 192 543 158 Q579 119 615 156 Q662 184 655 255 L589 374Z",
    579,
    144,
    502,
    286,
    "ffa4a6 ff6663 e84138 950302 520000",
    3,
  );
  petal(
    "M456 331 C483 176 580 238 566 168 Q614 137 631 197 Q691 241 617 304 L557 364Z",
    612,
    154,
    565,
    267,
    curl,
    2,
  );
  petal(
    "M466 277 C474 215 532 230 556 205 Q571 179 584 168 C581 246 494 204 466 277",
    521,
    219,
    527,
    235,
    "ffbebc ff877c d6362a 970401",
    1,
  );
  petal(
    "M466 305 C505 207 588 274 604 190 Q684 197 632 284 Q598 319 572 394Z",
    637,
    214,
    528,
    275,
    curl,
    2,
  );
  petal(
    "M440 333 Q485 304 489 288 Q542 219 604 270 L529 356Z",
    572,
    235,
    542,
    316,
    heart,
    1,
  );
  petal("M477 326 Q519 233 608 269 L592 310Z", 545, 254, 531, 306, heart, 2);
  petal(
    "M536 324 Q596 248 640 263 Q668 261 653 208 Q698 260 642 341 L611 371Z",
    613,
    261,
    649,
    321,
    curl,
    3,
  );
  petal(
    "M553 314 C622 332 666 324 676 318 Q719 323 580 456Z",
    637,
    320,
    659,
    399,
    curl,
    2,
  );
  petal(
    "M536 475 Q599 378 664 388 Q641 428 671 401 Q656 460 514 493Z",
    612,
    463,
    589,
    415,
    "ffabaf ff5e54 c82321 770600",
    2,
  );
  petal("M287 331 Q360 184 395 242 L444 325Z", 343, 228, 376, 288, heart, 2);
  petal(
    "M316 318 Q340 212 404 254 L455 325 Q393 330 357 389Z",
    409,
    245,
    386,
    329,
    heart,
    2,
  );
  petal(
    "M312 355 C301 308 345 248 410 266 Q448 286 406 345 L333 378Z",
    370,
    260,
    396,
    327,
    "ff997f ff725c e23a25 b22116 670301",
    3,
  );
  petal(
    "M376 338 Q393 275 416 276 Q444 278 454 320 L411 383Z",
    442,
    285,
    423,
    335,
    heart,
    1,
  );
  petal(
    "M434 352 C479 307 501 337 538 295 Q575 275 606 324 Q613 349 609 390 L535 428Z",
    564,
    283,
    540,
    387,
    "ff9b90 ff6556 f65542 c5281d 730300",
    2,
  );
  petal(
    "M433 351 Q471 320 495 325 Q547 286 574 333 Q600 353 554 411Z",
    561,
    308,
    520,
    388,
    curl,
    1,
  );
  petal(
    "M446 331 Q495 336 527 316 Q546 310 555 331 Q579 355 557 404 L462 416Z",
    527,
    316,
    509,
    389,
    "ffae92 ff7960 f35b38 ae2015 8d1609",
    2,
  );
  petal(
    "M557 407 C593 348 560 306 566 296 C620 327 603 356 628 401 L595 442Z",
    614,
    344,
    564,
    367,
    curl,
    2,
  );
  petal(
    "M374 321 Q409 297 453 327 Q490 337 516 362 L485 421 L358 390Z",
    435,
    313,
    402,
    377,
    "ffad92 ff7158 ed452a c12715 830701",
    2,
  );
  petal("M333 383 Q374 247 416 427 L404 460Z", 395, 347, 342, 390, curl, 2);
  petal(
    "M400 358 Q427 343 472 362 L452 363 Q505 368 536 417 L503 463 L406 419Z",
    468,
    360,
    433,
    430,
    curl,
    3,
  );
  petal(
    "M401 359 Q438 378 507 387 Q564 426 591 411 Q651 386 622 434 C612 476 549 493 512 501 L408 449Z",
    521,
    397,
    492,
    484,
    curl,
    2,
  );
  petal(
    "M414 364 C490 365 479 406 541 404 Q579 431 626 413 Q584 448 568 447 Q534 463 461 405Z",
    533,
    397,
    497,
    448,
    "ffbcb4 ff7668 f24c3a c32516",
    2,
  );
  petal(
    "M414 364 Q441 369 462 394 Q513 431 570 442 L469 470Z",
    507,
    408,
    472,
    472,
    "ff997f ff694d f44030 c8251a 8a100b",
    2,
  );
  line("M414 364 C465 358 505 435 568 441 Q597 454 623 422", "#ffd7c7bc", 2);
  petal(
    "M331 375 Q371 337 379 400 Q389 423 452 444 L489 483 L366 460Z",
    408,
    428,
    377,
    470,
    heart,
    1,
  );
  petal(
    "M360 424 Q355 352 369 377 Q407 430 426 438 Q387 418 360 391Z",
    381,
    383,
    362,
    418,
    curl,
    2,
  );
  petal(
    "M299 404 Q256 317 320 271 C289 387 331 273 363 330 Q377 355 351 368 C349 414 405 441 430 441 L352 491Z",
    357,
    327,
    294,
    385,
    "ff977b f85642 d52f1f 9b0c06 5c0102",
    3,
  );
  petal(
    "M323 310 Q357 319 366 335 Q370 358 352 366 L366 408 Q340 377 356 352 Q352 339 323 310",
    369,
    342,
    331,
    348,
    "ffbbb7 ff7368 e9362400",
    2,
  );
  petal(
    "M326 197 Q339 217 305 242 C274 292 288 316 286 337 C326 340 306 371 344 425 L335 479 C286 429 216 272 305 242Z",
    267,
    321,
    319,
    316,
    "ffadab ff7869 ca251e ff9189 fb4d3e",
    4,
  );
  petal(
    "M251 439 Q228 297 245 287 Q244 341 278 363 Q341 405 359 505 Q299 494 251 439",
    308,
    363,
    259,
    457,
    "ff9393 d64440 ae2721 790a0a 4e0001",
    3,
  );
  petal(
    "M317 397 Q342 416 367 500 L328 511 Q333 504 317 397",
    322,
    443,
    364,
    433,
    "ee777e bf3534 9e1514",
  );
  petal(
    "M335 413 C376 445 405 433 435 441 C470 449 532 486 527 495 Q551 511 591 484 Q550 531 470 546 Q411 494 370 496Z",
    443,
    445,
    413,
    523,
    "ffb0a9 fc7772 e44d49 ba3033 981321",
    2,
  );
  petal(
    "M337 420 Q373 433 425 442 Q399 472 337 420",
    378,
    452,
    388,
    432,
    "ffd6d5 ffb0b5 fe7566",
    1,
  );
  petal(
    "M458 538 C497 525 528 483 555 500 Q587 499 611 474 Q564 521 540 509 Q500 549 458 538",
    536,
    495,
    553,
    529,
    "ffafa8 f57375 c22f32 9d1516",
    2,
  );
  line(
    "M531 499 Q572 467 589 475 L647 444 Q628 471 596 475 Q572 493 532 501",
    "#ffadafcc",
    2,
  );

  // The turned lip of the lower petals catches a thin ribbon of sky.
  petal(
    "M533 500 Q563 481 594 474 Q658 454 676 406 Q659 462 618 473 Q561 521 533 500",
    600,
    487,
    589,
    471,
    "ffb3be ff919d e7465200",
    1,
  );
  petal(
    "M499 416 C473 398 445 375 432 374 Q448 381 498 433 Q542 469 593 462 Q533 456 499 416",
    545,
    422,
    537,
    469,
    "ffb8ae f9553a40 f9685500",
  );
  line("M347 424 Q375 444 420 442 Q444 436 473 459 T525 490", "#ffd4d4af", 1.5);
  line("M415 527 C441 558 539 545 556 560", "#ffaeb3aa", 1.5);
  // Condensation: short cast shadow, refracted warm lower edge and sky glint.
  function drop(x, y, r) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(random() - 0.5);
    ctx.scale(r, r * (0.65 + random() * 0.45));
    ctx.beginPath();
    ctx.arc(0, 0.12, 1, 0, 2 * Math.PI);
    ctx.fillStyle = linear(0, -1, 0, 1, "46011055 42011000 37000a66");
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, 2 * Math.PI);
    ctx.fillStyle = radial(
      0.1,
      -0.32,
      1.25,
      "56030c16 6c06181f fff3eb61 fff6eeea",
    );
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-0.36, -0.53, 0.28, 0.15, -0.49, 0, Math.PI * 2);
    ctx.fillStyle = "#fff9ebec";
    ctx.fill();
    ctx.restore();
  }
  for (const [x, y, r] of [
    [91, 177, 14],
    [79, 208, 6],
    [47, 232, 10],
    [87, 241, 7],
    [67, 311, 6],
    [40, 327, 6],
    [82, 331, 8],
    [153, 484, 11],
    [189, 495, 7],
    [193, 474, 5],
    [224, 510, 8],
    [234, 148, 8],
    [197, 70, 6],
    [172, 285, 6],
    [449, 623, 7],
    [682, 433, 10],
    [753, 421, 7],
    [738, 432, 5],
    [523, 581, 8],
    [494, 571, 7],
    [349, 560, 5],
    [75, 656, 9],
    [136, 667, 7],
    [155, 696, 9],
  ])
    drop(x, y, r);
  ctx.save();
  ctx.clip(new Path2D(outer));
  for (const [x, y, w, h] of [
    [183, 103, 80, 54],
    [70, 219, 62, 67],
    [78, 320, 78, 36],
    [231, 175, 32, 61],
    [175, 284, 44, 55],
    [172, 504, 74, 36],
    [362, 564, 46, 32],
    [480, 622, 53, 24],
    [493, 570, 56, 16],
    [575, 657, 85, 40],
    [754, 545, 56, 40],
    [744, 428, 47, 34],
    [687, 238, 30, 45],
    [429, 28, 47, 32],
  ]) {
    for (let i = 0; i < 125; i++) {
      const a = random() * 6.2832,
        r = Math.sqrt(random());
      const X = x + w * r * Math.sin(a),
        Y = y + h * r * Math.cos(a);
      if (i < 13) drop(X, Y, 1 + random() ** 3 * 4);
      else {
        ctx.fillStyle = i % 3 ? "#ffe4dc88" : "#63051153";
        ctx.fillRect(X, Y, 0.65 + random(), 1.2);
      }
    }
  }
  ctx.restore();
}

// Add fine vein structure and a slightly scalloped edge to the folded surfaces.
// This pass only runs when building the master bloom, never on a scroll frame.
export function texture(ctx) {
  const size = ctx.canvas.width;
  const source = ctx.getImageData(0, 0, size, size).data;
  const target = ctx.createImageData(size, size);
  const dest = target.data;
  const random = randomSource(34052);
  const noise = Float32Array.from({ length: 65536 }, () => random() - 0.5);
  function cloud(x, y) {
    const ix = Math.floor(x),
      iy = Math.floor(y);
    let a = x - ix,
      b = y - iy;
    a *= a * (3 - 2 * a);
    b *= b * (3 - 2 * b);
    const i = (ix + iy * 241) & 65535;
    return (
      (1 - b) * ((1 - a) * noise[i] + a * noise[(i + 1) & 65535]) +
      b * ((1 - a) * noise[(i + 241) & 65535] + a * noise[(i + 242) & 65535])
    );
  }
  for (let j = 0; j < size; j++) {
    const y = (j * 800) / size,
      Y = y - 339;
    for (let i = 0; i < size; i++) {
      const index = (i + j * size) * 4;
      const x = (i * 800) / size,
        X = x - 424;
      const edge = 1 - Math.min(1, (X * X + Y * Y) / 135000);
      const h =
        cloud(x / 22, y / 21) * 5 +
        cloud(x / 6, y / 5) * 2.4 +
        cloud(x / 2, y / 1.8) * 1.05;
      const v =
        cloud(y / 18, x / 18) * 5 +
        cloud(y / 7, x / 5) * 2.4 +
        cloud(y / 2, x / 2.5) * 1.25;
      const a = i + (h * size) / 800,
        b = j + (v * size) / 800;
      const u = Math.floor(a),
        w = Math.floor(b);
      if (u < 0 || u >= size - 1 || w < 0 || w >= size - 1) continue;
      const idx = (u + w * size) * 4,
        next = idx + size * 4;
      if (!source[idx + 3] && !source[next + 7]) continue;
      const f = a - u,
        g = b - w;
      const dim =
        (random() + random() - 1) * (16 - 6 * edge) +
        10 * cloud(x / 9, y / 10) +
        7 * cloud(x / 4, y / 4) +
        (17 - 9 * edge) *
          cloud((x + h - X * 0.031) / 3, (y + v - Y * 0.031) / 20);
      for (let c = 0; c < 4; c++) {
        const p = idx + c,
          q = next + c;
        const value =
          (1 - g) * ((1 - f) * source[p] + f * source[p + 4]) +
          g * ((1 - f) * source[q] + f * source[q + 4]);
        const folded = source[idx] > source[idx + 1] + 44;
        const lift = folded ? (c === 0 ? 9 : 5) : 0;
        dest[index + c] = c === 3 ? value : value + dim + lift;
      }
    }
  }
  ctx.putImageData(target, 0, 0);
}

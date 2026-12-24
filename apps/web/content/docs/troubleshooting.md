---
title: Troubleshooting
description: The questions people ask first and how to answer them.
group: Reference
order: 15
---

## The buddy does not show up

Open the browser console. If it says it could not fetch `/pets/index.json` the buddy files are not where the page looks. Run `npx sprite-buddy list` to see which buddies are registered and check that the `pets` attribute points at the same folder.

## The buddy shows but does not move when I drag it

You may have set the `inline` attribute. An inline buddy sits in the page flow and is not meant to be dragged. Remove `inline` to get the floating buddy that can be moved.

## My attribute change does nothing

A visitor's saved choices beat attributes for `pet` and `size` and `wander`. If you changed the attribute and nothing happens open the settings page and press Reset settings.

## My own buddy looks cut off

Check the sheet size. A version 1 sheet is 1536 by 1872 pixels and a version 2 sheet is 1536 by 2288. Run `npx sprite-buddy inspect` on the folder and it will tell you which one it found.

## The upload fails under my content security policy

Allow `blob:` images with `img-src 'self' blob:`. See [Privacy and CSP](/docs/privacy-and-csp).

## A buddy from another domain will not load

Buddies hosted on another domain need CORS headers on `pet.json` and on the spritesheet.

## It clashes with my Ctrl and K shortcut

Leave the page search off for your visitors by removing `search` from `features`, or by keeping the setting off in the lab.

## I found a bug

Please [open an issue on GitHub](https://github.com/pranaybathini/sprite-buddy/issues). A short description and the buddy folder that fails are the most useful things to include.

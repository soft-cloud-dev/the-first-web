---
title: Infrastructure · networks.solutions
description: A link on a topology map can pass through several physical layers. Follow it from a host interface to a switch port and down to the cable between them.
site:
  hide_title_block: true
  hide_outline: true
  hide_toc: true
  hide_footer_links: true
---

::::::::{div}
:class: ns-page

:::::::{div}
:class: shell

::::::{div}
:class: page-intro article-head

:::::{div}

::::{div}
:class: overline-wrap

[System atlas](index.md#atlas)

::::

# Infrastructure

<p class="prose-lead">A link on a topology map can pass through several physical layers. Follow it from a host interface to a switch port and down to the cable between them.</p>

:::::

<div class="figure-box" role="figure" aria-label="The physical layers that carry traffic.">
  <div class="large-art ns-svg-infrastructure"></div>
  <p class="caption">The physical layers that carry traffic.</p>
</div>

::::::

::::::{div}
:class: group

:::::{div}
:class: article

## Read the stack

The stacked planes represent the host, switching fabric, and physical medium. A logical interface can stay configured even when the path beneath it fails.

## Trace one dependency

Pick two application endpoints. Record their interfaces, switches, and physical uplinks. Mark every component the forward and return paths share.

## Two uplinks can share one failure

If both uplinks terminate on the same line card, a line-card failure removes both paths. Put the shared component on the diagram before counting redundant links.

:::::

::::::

::::::{div}
:class: group article-nav

[All atlas entries](index.md#atlas)

[Next entry · Connectivity](connectivity.md)

::::::

:::::::

::::::{div}
:class: site-foot

:::::{div}
:class: foot shell

[<img src="/assets/mark.svg" width="26" height="26" alt="">networks.solutions](index.md)

[Brand resources](identity.md#resources)

:::::

::::::

::::::::

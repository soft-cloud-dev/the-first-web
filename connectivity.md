---
title: Connectivity · networks.solutions
description: A connection has a path in each direction. Following both paths reveals where route choice, queues, and link capacity shape the exchange.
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

# Connectivity

<p class="prose-lead">A connection has a path in each direction. Following both paths reveals where route choice, queues, and link capacity shape the exchange.</p>

:::::

<div class="figure-box" role="figure" aria-label="The paths between one endpoint and another.">
  <div class="large-art ns-svg-connectivity"></div>
  <p class="caption">The paths between one endpoint and another.</p>
</div>

::::::

::::::{div}
:class: group

:::::{div}
:class: article

## Read the paths

Each strand joins two endpoints. The crossing strands illustrate different path choices. Parallel lines can still share switches, conduits, or an upstream provider.

## Compare both directions

Sketch a request from a client to a service. Add the reply as a second line. Mark the routing decision at each hop and identify where the two lines diverge.

## A return path can differ

Routers choose their next hop independently. A reply can cross a different provider or interface from the request. Record observations from both endpoints when investigating uneven latency.

:::::

::::::

::::::{div}
:class: group article-nav

[All atlas entries](index.md#atlas)

[Next entry · Distributed systems](distributed-systems.md)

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

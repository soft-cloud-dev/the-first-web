---
title: Routing Atlas · networks.solutions
description: A visual field guide to network infrastructure, connectivity, and distributed systems.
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
:class: hero

:::::{div}
<div class="overline">Routing atlas</div>

# Systems in<span>connection.</span>

<p class="lead">A visual field guide to network infrastructure, connectivity, and distributed systems.</p>

<div class="actions">
  <a class="cta" href="#atlas">Explore the atlas</a>
  <a class="text-link" href="#notes">Read field notes</a>
</div>
:::::

<div class="diagram hero-art" role="figure" aria-label="Junction study">
  <div class="drawing-top">
    <span class="fig-label"><span class="fig-key"></span>Junction study</span>
    <span class="diagram-id">A / B / C</span>
  </div>
  <img class="drawing-art" width="622" height="396" src="/assets/junction-still.svg" alt="Three coral fiber bundles bend around the center of a three-port junction.">
  <div class="drawing-foot ns-motion-host">
    <span class="meta">Three-port topology</span>
    <span class="ns-motion-placeholder"></span>
  </div>
</div>

::::::

::::::{div}
:class: group

:::::{div}
:class: section-intro

(atlas)=
## System atlas

Explore the network at three scales.

:::::

:::::{div}
:class: atlas-grid

::::{div}
:class: atlas-card

<div class="card-art ns-svg-infrastructure" aria-hidden="true"></div>

:::{div}
:class: card-info

<div class="item-head">

### [Infrastructure](infrastructure.md)

</div>

The physical layers that carry traffic.

:::

::::

::::{div}
:class: atlas-card

<div class="card-art ns-svg-connectivity" aria-hidden="true"></div>

:::{div}
:class: card-info

<div class="item-head">

### [Connectivity](connectivity.md)

</div>

The paths between one endpoint and another.

:::

::::

::::{div}
:class: atlas-card

<div class="card-art ns-svg-distributed-systems" aria-hidden="true"></div>

:::{div}
:class: card-info

<div class="item-head">

### [Distributed systems](distributed-systems.md)

</div>

How independent nodes coordinate shared work.

:::

::::

:::::

::::::

::::::{div}
:class: group split

:::::{div}

(notes)=
## Field notes

Short observations for reading a network diagram.

:::::

:::::{div}
:class: notes

<details>
  <summary>Two uplinks can share one failure</summary>
  <p>If both uplinks terminate on the same line card, a line-card failure removes both paths. Put the shared component on the diagram before counting redundant links.</p>
</details>
<details>
  <summary>A return path can differ</summary>
  <p>Routers choose their next hop independently. A reply can cross a different provider or interface from the request. Record observations from both endpoints when investigating uneven latency.</p>
</details>
<details>
  <summary>A timeout leaves the outcome open</summary>
  <p>A client can time out after the server commits a write but before the reply arrives. A stable request identifier lets the server recognize a retry and return the earlier result.</p>
</details>

:::::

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

---
title: Distributed systems · networks.solutions
description: When several machines maintain one service, messages take time to arrive. Each participant makes decisions using the information it has received so far.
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

# Distributed systems

<p class="prose-lead">When several machines maintain one service, messages take time to arrive. Each participant makes decisions using the information it has received so far.</p>

:::::

<div class="figure-box" role="figure" aria-label="How independent nodes coordinate shared work.">
  <div class="large-art ns-svg-distributed-systems"></div>
  <p class="caption">How independent nodes coordinate shared work.</p>
</div>

::::::

::::::{div}
:class: group

:::::{div}
:class: article

## Read the cluster

The highlighted nodes connect local groups. A line represents a possible exchange. It guarantees neither delivery nor a bound on how long the exchange will take.

## Follow an update

Draw a write at one node, its replication to a second, and the reply to the client. Mark which copies must acknowledge the change before the client sees success.

## A timeout leaves the outcome open

A client can time out after the server commits a write but before the reply arrives. A stable request identifier lets the server recognize a retry and return the earlier result.

:::::

::::::

::::::{div}
:class: group article-nav

[All atlas entries](index.md#atlas)

[Next entry · Infrastructure](infrastructure.md)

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

# Traffic AI Current Full Program

This version makes officer review more realistic and removes the old saved-evidence / AI-reasoning presentation from the review cards.

## Latest update

- Officer review is triggered by stronger operational signals such as severe vehicle build-up, high-risk relationships, road hazards, and crowded traffic with vulnerable road users.
- Review cases now generate an emergency description for traffic police.
- Review cases include action recommendations for police response, traffic guidance, dispatch, or signal adjustment.
- The review page header no longer says the system creates evidence packets with AI reasoning.
- The review cards no longer show sections named "Saved Evidence" or "AI Reasoning".

## Run

```bash
npm install
npm run dev
```


## Latest navigation and review cleanup

- Left navigation now only shows Live Map, Offline Video, and Officer Review.
- AI Pipeline, Advanced Modules, Problem Context, and Pilot Rollout pages remain in the codebase but are no longer shown in the sidebar.
- Officer Review now only shows live captured cases from the monitoring workflow.
- Old static sample cases are removed from the queue.


## Assessment evidence page

This version adds `/assessment`, a rubric-ready evidence page for the final project evaluation. It maps peer feedback to product improvements, shows a TAM/SAM/SOM-style market model, lists need evidence from the Quy Nhon proposal, includes a stakeholder validation log for interview notes, compares competitor categories, and explains the AGI-style technical implementation path from prototype to production.

## Performance optimisation note

This version reduces browser lag by using fewer TensorFlow detection passes, smaller inference canvases, adaptive lower-road detail scans, detection locks to prevent overlapping AI runs, slower automatic camera refresh, and a slower offline-video analysis cadence. Accuracy-focused logic is still kept, but the default experience is now balanced for smoother presentation on normal laptops.

## UI readability update

This version increases the size of the object labels drawn on AI boxes and improves readability of operational labels such as Object Detection, Relationship Graph, Complex Reasoning, Officer Review, and incident report text.

## Busyness scoring optimisation note

This version improves the live map traffic busyness layer. Camera status is now only a light prior, while the active camera score is mainly based on weighted detected road users, relationship graph evidence, high-risk interactions, and a smoothing filter. This reduces unstable jumps between Normal/Busy/Critical and avoids marking a camera as busy when the live AI has little traffic evidence.

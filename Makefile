NPX := npx
DEPENDENCY-CRUISER := depcruise src
DEPENDENCY-CRUISER-OPTIONS := --output-type dot

DOT := dot 
DOT-FLAGS := -Tsvg -o
DOT-PATH := dependency-graph.svg

.PHONY: dep dep-full run

dep: export DEPCRUISE_EXCLUDE = 1
dep: dep-full

dep-full:
	$(NPX) $(DEPENDENCY-CRUISER) $(DEPENDENCY-CRUISER-OPTIONS) | $(DOT) $(DOT-FLAGS) $(DOT-PATH)
	code $(DOT-PATH)

run:
	npm run dev

clean:
	powershell -NoProfile -Command "Get-ChildItem -Path src -Filter '*.js' -File -Recurse | Remove-Item -Force"
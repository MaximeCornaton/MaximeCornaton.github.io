import { offerChoices } from "./choices.js";
import { wakeName } from "./name.js";
import { showProjects } from "./projects.js";

offerChoices();
wakeName(document.getElementById("name"));
showProjects(document.getElementById("projects"));

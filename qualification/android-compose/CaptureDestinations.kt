package org.recall.qualification.compose

// SOURCE-ONLY qualification candidate. Not in app sources or enabled by Gradle.
// MainActivity's retained Session and existing save transaction remain authoritative.
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.RadioButton
import androidx.compose.material3.RadioButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp

data class DestinationRoot(val id: String, val label: String)

data class DestinationState(
    val roots: List<DestinationRoot>,
    val selectedTarget: String?,
    val confirmed: Boolean,
    val editable: Boolean
)

// Use the host's existing v6.3-derived colors, including its night palette.
data class DestinationColors(val ink: Color, val accent: Color, val selectedSurface: Color)

@Composable
fun CaptureDestinations(
    state: DestinationState,
    colors: DestinationColors,
    onSelect: (String?) -> Unit,
    modifier: Modifier = Modifier
) {
    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text("Save to", color = colors.ink, modifier = Modifier.semantics { heading() })
        LazyColumn(
        modifier = Modifier.fillMaxWidth().heightIn(max = 160.dp).selectableGroup(),
        verticalArrangement = Arrangement.spacedBy(2.dp)
    ) {
        item(key = "new") {
            DestinationRow("New memory", state.confirmed && state.selectedTarget == null,
                state.editable, colors) { onSelect(null) }
        }
        items(state.roots, key = { "root:" + it.id }) { root ->
            DestinationRow(root.label, state.confirmed && state.selectedTarget == root.id,
                state.editable, colors) { onSelect(root.id) }
        }
        }
    }
}

@Composable
private fun DestinationRow(
    text: String,
    selected: Boolean,
    enabled: Boolean,
    colors: DestinationColors,
    onClick: () -> Unit
) {
    Row(
        modifier = Modifier.fillMaxWidth().heightIn(min = 48.dp)
            .clip(RoundedCornerShape(9.dp))
            .background(if (selected) colors.selectedSurface else Color.Transparent)
            .selectable(selected = selected, enabled = enabled, role = Role.RadioButton, onClick = onClick)
            .padding(horizontal = 8.dp, vertical = 4.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        // The row owns selection/accessibility; the radio has no separate click target.
        RadioButton(selected = selected, onClick = null, enabled = enabled,
            colors = RadioButtonDefaults.colors(selectedColor = colors.accent))
        Text(text, color = colors.ink, maxLines = 2, overflow = TextOverflow.Ellipsis,
            modifier = Modifier.padding(start = 8.dp))
    }
}

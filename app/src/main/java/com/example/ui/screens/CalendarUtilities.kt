package com.example.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material.icons.rounded.EventNote
import androidx.compose.material.icons.rounded.PersonOutline
import androidx.compose.material.icons.rounded.SwapHoriz
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CheckboxDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.core.SolarDate
import com.example.core.VietnameseLunarEngine
import com.example.data.DailyNoteEntity
import com.example.data.Gender
import com.example.data.ProfileEntity
import com.example.ui.LunarConvertResult
import com.example.ui.components.NeumorphicActionButton
import com.example.ui.components.NeumorphicBadge
import com.example.ui.components.NeumorphicCard
import com.example.ui.components.NeumorphicPillToggle
import com.example.ui.components.neumorphicInset
import com.example.ui.components.neumorphicRaised
import com.example.ui.theme.LocalSeasonalPalette

/**
 * Utility Section 1: Quick Profile Switcher & Manager (Name, Solar/Lunar DOB, Gender)
 */
@Composable
fun ProfileManagerCard(
    profiles: List<ProfileEntity>,
    selectedProfile: ProfileEntity?,
    onSelect: (Long) -> Unit,
    onAddClick: () -> Unit,
    onEditClick: (ProfileEntity) -> Unit,
    onDeleteClick: (ProfileEntity) -> Unit
) {
    val palette = LocalSeasonalPalette.current
    NeumorphicCard(cornerRadius = 28.dp, contentPadding = 16.dp) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Icon(
                    imageVector = Icons.Rounded.PersonOutline,
                    contentDescription = null,
                    tint = palette.primaryAccent,
                    modifier = Modifier.size(20.dp)
                )
                Text(
                    text = "Hồ sơ tuổi xem ngày",
                    style = MaterialTheme.typography.titleMedium,
                    color = palette.textPrimary
                )
            }
            IconButton(
                onClick = onAddClick,
                modifier = Modifier.testTag("add_profile_button")
            ) {
                Icon(
                    imageVector = Icons.Rounded.Add,
                    contentDescription = "Thêm hồ sơ tuổi",
                    tint = palette.primaryAccent,
                    modifier = Modifier.size(22.dp)
                )
            }
        }

        Spacer(Modifier.height(8.dp))

        LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            items(profiles, key = { it.id }) { profile ->
                val isActive = profile.id == selectedProfile?.id
                val birthLunarYear = profile.resolveBirthLunarYear()
                val canChi = VietnameseLunarEngine.getCanChiYear(birthLunarYear)

                Box(
                    modifier = Modifier
                        .then(
                            if (isActive) {
                                Modifier.neumorphicRaised(
                                    palette = palette,
                                    cornerRadius = 18.dp,
                                    offset = 3.dp,
                                    blurRadius = 7.dp,
                                    backgroundColor = palette.surfaceHighlight
                                )
                                    .border(1.2.dp, palette.primaryAccent.copy(alpha = 0.55f), RoundedCornerShape(18.dp))
                            } else {
                                Modifier.neumorphicInset(palette, cornerRadius = 18.dp, depth = 2.dp)
                            }
                        )
                        .clip(RoundedCornerShape(18.dp))
                        .clickable { onSelect(profile.id) }
                        .padding(horizontal = 14.dp, vertical = 10.dp)
                        .testTag("profile_chip_${profile.id}")
                ) {
                    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(
                            text = profile.name,
                            style = MaterialTheme.typography.labelLarge.copy(
                                fontWeight = if (isActive) FontWeight.Bold else FontWeight.Medium
                            ),
                            color = if (isActive) palette.primaryAccent else palette.textPrimary,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Text(
                            text = "$canChi · ${profile.birthYear} · ${profile.genderEnum().label}",
                            style = MaterialTheme.typography.labelSmall,
                            color = palette.textSecondary,
                            maxLines = 1
                        )
                    }
                }
            }
        }

        if (selectedProfile != null) {
            Spacer(Modifier.height(10.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Đang dùng: ${selectedProfile.name} (${selectedProfile.birthDay}/${selectedProfile.birthMonth}/${selectedProfile.birthYear} ${if (selectedProfile.isLunarBirth) "ÂL" else "DL"})",
                    style = MaterialTheme.typography.bodySmall,
                    color = palette.textSecondary,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f)
                )
                Row {
                    IconButton(onClick = { onEditClick(selectedProfile) }) {
                        Icon(
                            imageVector = Icons.Rounded.Edit,
                            contentDescription = "Chỉnh sửa hồ sơ",
                            tint = palette.textSecondary,
                            modifier = Modifier.size(18.dp)
                        )
                    }
                    if (profiles.size > 1) {
                        IconButton(onClick = { onDeleteClick(selectedProfile) }) {
                            Icon(
                                imageVector = Icons.Rounded.DeleteOutline,
                                contentDescription = "Xóa hồ sơ",
                                tint = palette.badColor,
                                modifier = Modifier.size(18.dp)
                            )
                        }
                    }
                }
            }
        }
    }
}

/**
 * Utility Section 2: Lunar -> Solar Converter with leap month option & jump button.
 */
@Composable
fun LunarToSolarConverterCard(
    result: LunarConvertResult?,
    onConvert: (Int, Int, Int, Boolean) -> Unit,
    onJumpToDate: (SolarDate) -> Unit
) {
    val palette = LocalSeasonalPalette.current
    var dayText by remember { mutableStateOf("1") }
    var monthText by remember { mutableStateOf("1") }
    var yearText by remember { mutableStateOf("2027") }
    var isLeap by remember { mutableStateOf(false) }

    val tfColors = OutlinedTextFieldDefaults.colors(
        focusedBorderColor = palette.primaryAccent,
        unfocusedBorderColor = palette.darkShadow.copy(alpha = 0.45f),
        focusedLabelColor = palette.primaryAccent,
        unfocusedLabelColor = palette.textSecondary,
        focusedTextColor = palette.textPrimary,
        unfocusedTextColor = palette.textPrimary,
        cursorColor = palette.primaryAccent
    )

    NeumorphicCard(cornerRadius = 28.dp, contentPadding = 16.dp) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Icon(
                imageVector = Icons.Rounded.SwapHoriz,
                contentDescription = null,
                tint = palette.primaryAccent,
                modifier = Modifier.size(20.dp)
            )
            Text(
                text = "Đổi ngày Âm lịch sang Dương lịch",
                style = MaterialTheme.typography.titleMedium,
                color = palette.textPrimary
            )
        }

        Spacer(Modifier.height(12.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            OutlinedTextField(
                value = dayText,
                onValueChange = { if (it.length <= 2 && it.all(Char::isDigit)) dayText = it },
                label = { Text("Ngày ÂL") },
                singleLine = true,
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                colors = tfColors,
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.weight(1f).testTag("convert_day_input")
            )
            OutlinedTextField(
                value = monthText,
                onValueChange = { if (it.length <= 2 && it.all(Char::isDigit)) monthText = it },
                label = { Text("Tháng ÂL") },
                singleLine = true,
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                colors = tfColors,
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.weight(1f).testTag("convert_month_input")
            )
            OutlinedTextField(
                value = yearText,
                onValueChange = { if (it.length <= 4 && it.all(Char::isDigit)) yearText = it },
                label = { Text("Năm ÂL") },
                singleLine = true,
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                colors = tfColors,
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.weight(1.3f).testTag("convert_year_input")
            )
        }

        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.padding(top = 4.dp)
        ) {
            Checkbox(
                checked = isLeap,
                onCheckedChange = { isLeap = it },
                colors = CheckboxDefaults.colors(checkedColor = palette.primaryAccent)
            )
            Text(
                text = "Tháng nhuận",
                style = MaterialTheme.typography.bodyMedium,
                color = palette.textSecondary,
                modifier = Modifier.clickable { isLeap = !isLeap }
            )
            Spacer(Modifier.weight(1f))
            TextButton(
                onClick = {
                    val d = dayText.toIntOrNull() ?: 1
                    val m = monthText.toIntOrNull() ?: 1
                    val y = yearText.toIntOrNull() ?: 2027
                    onConvert(d, m, y, isLeap)
                },
                modifier = Modifier.testTag("convert_submit_button")
            ) {
                Text(
                    text = "Quy đổi",
                    style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold),
                    color = palette.primaryAccent
                )
            }
        }

        if (result != null) {
            Spacer(Modifier.height(6.dp))
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .neumorphicInset(palette, cornerRadius = 16.dp, depth = 2.dp)
                    .padding(12.dp)
            ) {
                if (result.solar != null) {
                    val s = result.solar
                    val jd = VietnameseLunarEngine.jdFromDate(s.day, s.month, s.year)
                    val dow = VietnameseLunarEngine.DAY_OF_WEEK_NAMES[VietnameseLunarEngine.getDayOfWeekIndex(jd)]
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(
                            text = "Kết quả: $dow, ngày ${s.day}/${s.month}/${s.year} (Dương lịch)",
                            style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                            color = palette.goodColor
                        )
                        NeumorphicActionButton(
                            text = "Xem ngày này trên lịch",
                            onClick = { onJumpToDate(s) },
                            accentFill = false,
                            testTag = "jump_converted_date_button"
                        )
                    }
                } else {
                    Text(
                        text = result.error ?: "Không thể quy đổi ngày này.",
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.badColor
                    )
                }
            }
        }
    }
}

/**
 * Utility Section 3: Daily Notes & Events (persisted via Room local DB)
 */
@Composable
fun DailyNotesCard(
    selectedDate: SolarDate,
    notes: List<DailyNoteEntity>,
    onAddClick: () -> Unit,
    onDeleteNote: (Long) -> Unit
) {
    val palette = LocalSeasonalPalette.current
    NeumorphicCard(cornerRadius = 28.dp, contentPadding = 16.dp) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Icon(
                    imageVector = Icons.Rounded.EventNote,
                    contentDescription = null,
                    tint = palette.primaryAccent,
                    modifier = Modifier.size(20.dp)
                )
                Text(
                    text = "Ghi chú ngày ${selectedDate.day}/${selectedDate.month}",
                    style = MaterialTheme.typography.titleMedium,
                    color = palette.textPrimary
                )
            }
            IconButton(
                onClick = onAddClick,
                modifier = Modifier.testTag("add_note_button")
            ) {
                Icon(
                    imageVector = Icons.Rounded.Add,
                    contentDescription = "Thêm ghi chú",
                    tint = palette.primaryAccent,
                    modifier = Modifier.size(22.dp)
                )
            }
        }

        if (notes.isEmpty()) {
            Spacer(Modifier.height(6.dp))
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .neumorphicInset(palette, cornerRadius = 16.dp, depth = 2.dp)
                    .padding(16.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "Chưa có sự kiện nào trong ngày này. Nhấn + để lưu ghi chú cá nhân.",
                    style = MaterialTheme.typography.bodySmall,
                    color = palette.textMuted
                )
            }
        } else {
            Spacer(Modifier.height(8.dp))
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                notes.forEach { note ->
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .neumorphicInset(palette, cornerRadius = 16.dp, depth = 2.dp)
                            .padding(horizontal = 12.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Box(
                            modifier = Modifier
                                .size(8.dp)
                                .clip(CircleShape)
                                .background(palette.primaryAccent)
                        )
                        Spacer(Modifier.width(10.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Text(
                                    text = note.title,
                                    style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                                    color = palette.textPrimary,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                    modifier = Modifier.weight(1f, fill = false)
                                )
                                NeumorphicBadge(text = note.category, accentColor = palette.goldAccent)
                            }
                            if (note.content.isNotBlank()) {
                                Spacer(Modifier.height(2.dp))
                                Text(
                                    text = note.content,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = palette.textSecondary
                                )
                            }
                        }
                        IconButton(onClick = { onDeleteNote(note.id) }) {
                            Icon(
                                imageVector = Icons.Rounded.DeleteOutline,
                                contentDescription = "Xóa ghi chú",
                                tint = palette.badColor,
                                modifier = Modifier.size(18.dp)
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun ProfileEditorDialog(
    initial: ProfileEntity?,
    onDismiss: () -> Unit,
    onSave: (name: String, day: Int, month: Int, year: Int, isLunar: Boolean, isLeap: Boolean, gender: Gender) -> Unit
) {
    val palette = LocalSeasonalPalette.current
    var name by remember { mutableStateOf(initial?.name ?: "") }
    var day by remember { mutableStateOf((initial?.birthDay ?: 15).toString()) }
    var month by remember { mutableStateOf((initial?.birthMonth ?: 6).toString()) }
    var year by remember { mutableStateOf((initial?.birthYear ?: 1985).toString()) }
    var isLunar by remember { mutableStateOf(initial?.isLunarBirth ?: false) }
    var isLeap by remember { mutableStateOf(initial?.isLeapMonth ?: false) }
    var gender by remember { mutableStateOf(initial?.genderEnum() ?: Gender.NAM) }

    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = palette.surfaceHighlight,
        title = {
            Text(
                text = if (initial == null) "Thêm hồ sơ tuổi" else "Cập nhật hồ sơ",
                style = MaterialTheme.typography.headlineMedium,
                color = palette.textPrimary
            )
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedTextField(
                    value = name,
                    onValueChange = { name = it },
                    label = { Text("Họ tên / Danh xưng") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth().testTag("profile_name_input")
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = day,
                        onValueChange = { if (it.length <= 2 && it.all(Char::isDigit)) day = it },
                        label = { Text("Ngày") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = month,
                        onValueChange = { if (it.length <= 2 && it.all(Char::isDigit)) month = it },
                        label = { Text("Tháng") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = year,
                        onValueChange = { if (it.length <= 4 && it.all(Char::isDigit)) year = it },
                        label = { Text("Năm sinh") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        modifier = Modifier.weight(1.3f).testTag("profile_year_input")
                    )
                }
                NeumorphicPillToggle(
                    options = listOf("Dương lịch", "Âm lịch"),
                    selectedIndex = if (isLunar) 1 else 0,
                    onSelect = { isLunar = (it == 1) },
                    modifier = Modifier.fillMaxWidth()
                )
                if (isLunar) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Checkbox(checked = isLeap, onCheckedChange = { isLeap = it })
                        Text("Tháng nhuận", style = MaterialTheme.typography.bodySmall)
                    }
                }
                NeumorphicPillToggle(
                    options = listOf("Nam", "Nữ"),
                    selectedIndex = if (gender == Gender.NAM) 0 else 1,
                    onSelect = { gender = if (it == 0) Gender.NAM else Gender.NU },
                    modifier = Modifier.fillMaxWidth()
                )
            }
        },
        confirmButton = {
            TextButton(
                onClick = {
                    val y = year.toIntOrNull()?.coerceIn(1920, 2026) ?: 1985
                    val m = month.toIntOrNull()?.coerceIn(1, 12) ?: 6
                    val d = day.toIntOrNull()?.coerceIn(1, 31) ?: 15
                    onSave(name, d, m, y, isLunar, isLeap, gender)
                },
                modifier = Modifier.testTag("save_profile_button")
            ) {
                Text("Lưu hồ sơ", fontWeight = FontWeight.Bold, color = palette.primaryAccent)
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Hủy", color = palette.textSecondary)
            }
        }
    )
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun NoteEditorDialog(
    selectedDate: SolarDate,
    onDismiss: () -> Unit,
    onSave: (title: String, content: String, category: String) -> Unit
) {
    val palette = LocalSeasonalPalette.current
    var title by remember { mutableStateOf("") }
    var content by remember { mutableStateOf("") }
    var category by remember { mutableStateOf("Gia đình") }
    val categories = listOf("Gia đình", "Công việc", "Cúng lễ", "Sinh nhật", "Khác")

    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = palette.surfaceHighlight,
        title = {
            Text(
                text = "Thêm ghi chú ${selectedDate.day}/${selectedDate.month}/${selectedDate.year}",
                style = MaterialTheme.typography.headlineMedium,
                color = palette.textPrimary
            )
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedTextField(
                    value = title,
                    onValueChange = { title = it },
                    label = { Text("Tiêu đề sự kiện") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth().testTag("note_title_input")
                )
                OutlinedTextField(
                    value = content,
                    onValueChange = { content = it },
                    label = { Text("Chi tiết (tùy chọn)") },
                    maxLines = 3,
                    modifier = Modifier.fillMaxWidth()
                )
                FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    categories.forEach { cat ->
                        FilterChip(
                            selected = category == cat,
                            onClick = { category = cat },
                            label = { Text(cat, style = MaterialTheme.typography.labelSmall) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = palette.primaryAccent.copy(alpha = 0.16f),
                                selectedLabelColor = palette.primaryAccent
                            )
                        )
                    }
                }
            }
        },
        confirmButton = {
            TextButton(
                onClick = {
                    if (title.isNotBlank()) {
                        onSave(title, content, category)
                    }
                },
                modifier = Modifier.testTag("save_note_button")
            ) {
                Text("Lưu", fontWeight = FontWeight.Bold, color = palette.primaryAccent)
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Hủy", color = palette.textSecondary)
            }
        }
    )
}

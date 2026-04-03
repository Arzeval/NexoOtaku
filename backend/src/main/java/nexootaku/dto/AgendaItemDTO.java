package nexootaku.dto;

import java.io.Serializable;

/**
 * Data Transfer Object representing an item within a user's personal agenda.
 * <p>
 * This class is used to send a unified view of scheduled activities (like events
 * or tracked anime) to the frontend, including metadata such as date, time,
 * location, and visual themes.
 * </p>
 */
public class AgendaItemDTO implements Serializable {

    /**
     * Unique identifier for the agenda item.
     */
    private Long id;

    /**
     * The type of item (e.g., "EVENT", "ANIME").
     */
    private String type;

    /**
     * The display title of the agenda item.
     */
    private String title;

    /**
     * A brief summary or description of the activity.
     */
    private String description;

    /**
     * The scheduled date for the item.
     */
    private String date;

    /**
     * The specific time of day for the activity.
     */
    private String hora;

    /**
     * URL or path to the representative image for the item.
     */
    private String image;

    /**
     * UI styling theme or category color associated with the item.
     */
    private String theme;

    /**
     * Physical or virtual location where the activity takes place.
     */
    private String location;

    /**
     * Default no-args constructor for serialization.
     */
    public AgendaItemDTO() {
    }

    /**
     * Constructs a fully initialized AgendaItemDTO.
     *
     * @param id          Unique identifier.
     * @param type        Type of activity.
     * @param title       Display title.
     * @param description Brief description.
     * @param date        Scheduled date.
     * @param hora        Scheduled time.
     * @param image       Representative image URL.
     * @param theme       UI theme/category.
     * @param location    Activity location.
     */
    public AgendaItemDTO(Long id, String type, String title, String description,
                         String date, String hora, String image,
                         String theme, String location) {
        this.id = id;
        this.type = type;
        this.title = title;
        this.description = description;
        this.date = date;
        this.hora = hora;
        this.image = image;
        this.theme = theme;
        this.location = location;
    }


    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getDate() {
        return date;
    }

    public void setDate(String date) {
        this.date = date;
    }

    public String getHora() {
        return hora;
    }

    public void setHora(String hora) {
        this.hora = hora;
    }

    public String getImage() {
        return image;
    }

    public void setImage(String image) {
        this.image = image;
    }

    public String getTheme() {
        return theme;
    }

    public void setTheme(String theme) {
        this.theme = theme;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }
}
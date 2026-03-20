package gba.leave.entity;

import com.fasterxml.jackson.annotation.JsonFormat;

import javax.persistence.*;
import java.io.Serializable;
import java.time.LocalDate;

@Entity
@Table(name = "free_days_templates")
public class FreeDayTemplate implements Serializable
{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "free_day_template_id")
    private Integer freeDayTemplateId;

    @Column(name = "date")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate date;

    @Column(name = "name")
    private String name;

    public Integer getFreeDayTemplateId() {
        return freeDayTemplateId;
    }

    public void setFreeDayTemplateId(Integer freeDayTemplateId) {
        this.freeDayTemplateId = freeDayTemplateId;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }
}